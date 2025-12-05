import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Target,
  TrendingUp,
  Warning,
  CheckCircle,
  Sparkle,
  ChartLine,
  Lightbulb,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface JobSuccessPredictorProps {
  jobId: string;
}

interface SuccessFactor {
  factor: string;
  score: number; // 0-100
  impact: 'high' | 'medium' | 'low';
  reasoning: string;
}

interface SuccessPrediction {
  overall: {
    successProbability: number; // 0-100
    confidence: number;
    riskLevel: 'low' | 'medium' | 'high';
  };
  factors: SuccessFactor[];
  recommendations: string[];
  similarJobs: {
    total: number;
    successful: number;
    successRate: number;
  };
}

export function JobSuccessPredictor({
  jobId
}: JobSuccessPredictorProps) {
  const [prediction, setPrediction] = useState<SuccessPrediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'factors' | 'similar' | 'recommendations'>('overview');

  useEffect(() => {
    loadPrediction();
  }, [jobId]);

  const loadPrediction = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const job = allJobs.find(j => j.id === jobId);
      
      if (!job) {
        setPrediction(null);
        return;
      }

      // Find similar completed jobs
      const similarJobs = allJobs.filter(j => {
        if (j.id === jobId) return false;
        if (j.status !== 'completed' && j.status !== 'cancelled') return false;
        
        const categoryMatch = j.serviceCategory === job.serviceCategory;
        const locationMatch = job.location?.state === j.location?.state;
        
        return categoryMatch && locationMatch;
      });

      const successfulJobs = similarJobs.filter(j => j.status === 'completed');
      const successRate = similarJobs.length > 0
        ? (successfulJobs.length / similarJobs.length) * 100
        : 70; // Default if no similar jobs

      // Analyze success factors
      const factors: SuccessFactor[] = [];

      // Budget factor
      const cost = job.estimatedCost || job.actualCost;
      const jobValue = cost
        ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost)
        : 0;
      
      let budgetScore = 50;
      if (jobValue > 0) {
        const avgSimilar = similarJobs.length > 0
          ? similarJobs.reduce((sum, j) => {
              const c = j.estimatedCost || j.actualCost;
              if (!c) return sum;
              const v = typeof c === 'object' ? (c.min + c.max) / 2 : c;
              return sum + (typeof v === 'number' ? v : 0);
            }, 0) / similarJobs.length
          : 0;
        
        if (avgSimilar > 0) {
          const ratio = jobValue / avgSimilar;
          if (ratio >= 0.9 && ratio <= 1.1) {
            budgetScore = 90;
          } else if (ratio >= 0.8 && ratio <= 1.2) {
            budgetScore = 75;
          } else {
            budgetScore = 60;
          }
        }
      } else {
        budgetScore = 40;
      }

      factors.push({
        factor: 'Budget',
        score: budgetScore,
        impact: budgetScore < 60 ? 'high' : budgetScore < 80 ? 'medium' : 'low',
        reasoning: jobValue > 0
          ? `Budget is ${budgetScore >= 80 ? 'well-aligned' : budgetScore >= 60 ? 'reasonably aligned' : 'misaligned'} with market`
          : 'No budget set - reduces contractor interest'
      });

      // Description quality
      const descLength = (job.description || '').length;
      let descScore = 50;
      if (descLength > 200 && descLength < 1000) {
        descScore = 90;
      } else if (descLength > 100) {
        descScore = 75;
      } else if (descLength > 0) {
        descScore = 50;
      } else {
        descScore = 30;
      }

      factors.push({
        factor: 'Description Quality',
        score: descScore,
        impact: descScore < 50 ? 'high' : descScore < 75 ? 'medium' : 'low',
        reasoning: descLength > 200
          ? 'Detailed description helps contractors understand scope'
          : 'Description is too brief - may reduce bid quality'
      });

      // Timeline clarity
      let timelineScore = 70;
      if (job.dueDate) {
        const daysUntil = (new Date(job.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        if (daysUntil > 0 && daysUntil < 60) {
          timelineScore = 90;
        } else if (daysUntil > 60) {
          timelineScore = 80;
        }
      } else {
        timelineScore = 50;
      }

      factors.push({
        factor: 'Timeline',
        score: timelineScore,
        impact: timelineScore < 60 ? 'medium' : 'low',
        reasoning: job.dueDate
          ? 'Clear timeline helps contractors plan'
          : 'No timeline specified - may reduce urgency'
      });

      // Category match
      let categoryScore = 80;
      if (!job.serviceCategory) {
        categoryScore = 40;
      }

      factors.push({
        factor: 'Category',
        score: categoryScore,
        impact: categoryScore < 50 ? 'high' : 'low',
        reasoning: job.serviceCategory
          ? 'Properly categorized for better matching'
          : 'Missing category - reduces visibility'
      });

      // Location completeness
      let locationScore = 70;
      if (job.location?.city && job.location?.zipCode) {
        locationScore = 90;
      } else if (job.location?.city || job.location?.state) {
        locationScore = 70;
      } else {
        locationScore = 40;
      }

      factors.push({
        factor: 'Location',
        score: locationScore,
        impact: locationScore < 50 ? 'high' : 'low',
        reasoning: job.location?.city && job.location?.zipCode
          ? 'Complete location information'
          : 'Incomplete location - may reduce contractor interest'
      });

      // Calculate overall success probability
      const avgFactorScore = factors.reduce((sum, f) => sum + f.score, 0) / factors.length;
      const successProbability = (avgFactorScore * 0.7) + (successRate * 0.3);
      const confidence = similarJobs.length > 10 ? 90 : similarJobs.length > 5 ? 75 : 60;

      // Determine risk level
      let riskLevel: 'low' | 'medium' | 'high' = 'low';
      if (successProbability < 50) {
        riskLevel = 'high';
      } else if (successProbability < 70) {
        riskLevel = 'medium';
      }

      // Generate recommendations
      const recommendations: string[] = [];

      if (budgetScore < 60) {
        recommendations.push('Set or adjust budget to align with market rates');
      }

      if (descScore < 75) {
        recommendations.push('Expand job description with more details about scope and requirements');
      }

      if (timelineScore < 70) {
        recommendations.push('Add target completion date to improve planning');
      }

      if (categoryScore < 80) {
        recommendations.push('Select appropriate service category for better matching');
      }

      if (locationScore < 80) {
        recommendations.push('Complete location information (city and zip code)');
      }

      if (recommendations.length === 0) {
        recommendations.push('Job is well-structured - high success probability');
        recommendations.push('Monitor bid activity and adjust if needed');
      }

      setPrediction({
        overall: {
          successProbability,
          confidence,
          riskLevel
        },
        factors,
        recommendations,
        similarJobs: {
          total: similarJobs.length,
          successful: successfulJobs.length,
          successRate
        }
      });
    } catch (error) {
      console.error('Failed to load prediction:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!prediction) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Target className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No prediction data available</p>
        </CardContent>
      </Card>
    );
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-orange-600 bg-orange-500/10 border-orange-500/20';
      default: return 'text-green-600 bg-green-500/10 border-green-500/20';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-orange-600';
      default: return 'text-green-600';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Success Predictor
          <Badge variant={prediction.overall.riskLevel === 'low' ? 'default' : prediction.overall.riskLevel === 'high' ? 'destructive' : 'secondary'}>
            {Math.round(prediction.overall.successProbability)}% success
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Prediction */}
        <div className={`mb-6 p-4 rounded-lg border-2 ${getRiskColor(prediction.overall.riskLevel)}`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Success Probability</p>
              <p className="text-3xl font-bold">{Math.round(prediction.overall.successProbability)}%</p>
              <Progress value={prediction.overall.successProbability} className="h-2 mt-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Confidence</p>
              <p className="text-3xl font-bold">{Math.round(prediction.overall.confidence)}%</p>
              <Progress value={prediction.overall.confidence} className="h-2 mt-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
              <p className="text-2xl font-bold capitalize">{prediction.overall.riskLevel}</p>
              <Badge variant={prediction.overall.riskLevel === 'low' ? 'default' : prediction.overall.riskLevel === 'high' ? 'destructive' : 'secondary'} className="mt-2">
                {prediction.overall.riskLevel === 'low' ? 'Low Risk' : prediction.overall.riskLevel === 'high' ? 'High Risk' : 'Medium Risk'}
              </Badge>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="factors">Factors</TabsTrigger>
            <TabsTrigger value="similar">Similar Jobs</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Key Factors Summary */}
            {prediction.factors
              .sort((a, b) => {
                const impactOrder = { high: 3, medium: 2, low: 1 };
                return impactOrder[b.impact] - impactOrder[a.impact];
              })
              .slice(0, 3)
              .map((factor, index) => (
                <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{factor.factor}</h4>
                    <Badge variant={factor.impact === 'high' ? 'destructive' : factor.impact === 'medium' ? 'default' : 'secondary'}>
                      {factor.impact} impact
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <Progress value={factor.score} className="flex-1 h-2" />
                    <span className="text-sm font-semibold">{Math.round(factor.score)}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{factor.reasoning}</p>
                </div>
              ))}
          </TabsContent>

          <TabsContent value="factors" className="space-y-4 mt-6">
            {prediction.factors.map((factor, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{factor.factor}</h4>
                    <p className="text-xs text-muted-foreground">Impact: {factor.impact}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{Math.round(factor.score)}%</p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                </div>
                
                <Progress value={factor.score} className="h-3 mb-2" />
                
                <div className="pt-3 border-t">
                  <p className="text-xs text-muted-foreground">{factor.reasoning}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="similar" className="space-y-4 mt-6">
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <h4 className="text-sm font-semibold mb-3">Similar Jobs Analysis</h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Similar</p>
                  <p className="text-2xl font-bold">{prediction.similarJobs.total}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Successful</p>
                  <p className="text-2xl font-bold text-green-600">{prediction.similarJobs.successful}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Success Rate</p>
                  <p className="text-2xl font-bold">{prediction.similarJobs.successRate.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4 mt-6">
            {prediction.recommendations.length > 0 ? (
              <div className="space-y-2">
                {prediction.recommendations.map((rec, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No recommendations available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

