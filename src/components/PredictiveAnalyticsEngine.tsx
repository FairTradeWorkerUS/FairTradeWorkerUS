import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Brain,
  TrendUp,
  TrendDown,
  ChartLine,
  Calendar,
  Target,
  Lightning,
  Sparkle,
  Warning,
  CheckCircle,
  Clock,
  CurrencyDollar,
  Users,
  Briefcase
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface PredictiveAnalyticsEngineProps {
  userId?: string;
  userRole?: 'homeowner' | 'contractor' | 'operator';
  predictionType?: 'revenue' | 'jobs' | 'demand' | 'all';
}

interface Prediction {
  metric: string;
  current: number;
  predicted30Days: number;
  predicted90Days: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  factors: string[];
  recommendations: string[];
}

interface PredictiveAnalytics {
  revenue: Prediction;
  jobs: Prediction;
  demand: Prediction;
  market: Prediction;
  overall: {
    growthProjection: number;
    riskLevel: 'low' | 'medium' | 'high';
    opportunityScore: number;
    keyFactors: string[];
  };
}

export function PredictiveAnalyticsEngine({ 
  userId, 
  userRole = 'contractor',
  predictionType = 'all'
}: PredictiveAnalyticsEngineProps) {
  const [predictions, setPredictions] = useState<PredictiveAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'jobs' | 'demand' | 'market'>('overview');

  useEffect(() => {
    loadPredictions();
  }, [userId, userRole, predictionType]);

  const loadPredictions = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter jobs based on user and role
      let userJobs: Job[] = [];
      if (userId) {
        if (userRole === 'homeowner') {
          userJobs = allJobs.filter(j => j.homeownerId === userId);
        } else if (userRole === 'contractor') {
          userJobs = allJobs.filter(j => j.contractorId === userId);
        }
      } else {
        userJobs = allJobs;
      }

      // Calculate historical trends
      const now = new Date();
      const last30Days = userJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      });
      
      const last90Days = userJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 90;
      });

      // Revenue predictions
      const completedJobs30 = last30Days.filter(j => j.status === 'completed');
      const currentRevenue = completedJobs30.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      const completedJobs90 = last90Days.filter(j => j.status === 'completed');
      const revenue90 = completedJobs90.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      const dailyRevenue30 = currentRevenue / 30;
      const dailyRevenue90 = revenue90 / 90;
      const revenueGrowthRate = dailyRevenue90 > 0 ? ((dailyRevenue30 - dailyRevenue90) / dailyRevenue90) * 100 : 0;

      const predictedRevenue30 = currentRevenue * (1 + revenueGrowthRate / 100);
      const predictedRevenue90 = currentRevenue * 3 * (1 + revenueGrowthRate / 100);

      // Job predictions
      const currentJobs = last30Days.length;
      const jobs90 = last90Days.length;
      const jobGrowthRate = jobs90 > 0 ? ((currentJobs * 3 - jobs90) / jobs90) * 100 : 0;
      const predictedJobs30 = currentJobs * (1 + jobGrowthRate / 100);
      const predictedJobs90 = currentJobs * 3 * (1 + jobGrowthRate / 100);

      // Confidence calculations (based on data volume)
      const dataPoints = userJobs.length;
      const revenueConfidence = dataPoints >= 50 ? 85 : dataPoints >= 20 ? 70 : dataPoints >= 10 ? 60 : 40;
      const jobsConfidence = dataPoints >= 30 ? 80 : dataPoints >= 15 ? 65 : dataPoints >= 5 ? 55 : 35;

      // Generate factors and recommendations
      const revenueFactors: string[] = [];
      const revenueRecommendations: string[] = [];
      
      if (revenueGrowthRate > 10) {
        revenueFactors.push('Strong revenue growth trend');
        revenueRecommendations.push('Maintain current momentum');
      } else if (revenueGrowthRate < -5) {
        revenueFactors.push('Revenue declining');
        revenueRecommendations.push('Focus on high-value opportunities');
      }

      if (dataPoints < 20) {
        revenueRecommendations.push('Need more historical data for accurate predictions');
      }

      const jobsFactors: string[] = [];
      const jobsRecommendations: string[] = [];
      
      if (jobGrowthRate > 10) {
        jobsFactors.push('Job volume increasing');
        jobsRecommendations.push('Scale operations to handle growth');
      }

      // Overall assessment
      const growthProjection = (revenueGrowthRate + jobGrowthRate) / 2;
      const riskLevel = dataPoints < 20 ? 'high' : dataPoints < 50 ? 'medium' : 'low';
      const opportunityScore = Math.min(100, Math.max(0, 
        (revenueGrowthRate * 0.4) + 
        (jobGrowthRate * 0.3) + 
        (dataPoints >= 20 ? 30 : 10)
      ));

      setPredictions({
        revenue: {
          metric: 'Revenue',
          current: currentRevenue,
          predicted30Days: predictedRevenue30,
          predicted90Days: predictedRevenue90,
          confidence: revenueConfidence,
          trend: revenueGrowthRate > 5 ? 'up' : revenueGrowthRate < -5 ? 'down' : 'stable',
          factors: revenueFactors,
          recommendations: revenueRecommendations
        },
        jobs: {
          metric: 'Jobs',
          current: currentJobs,
          predicted30Days: predictedJobs30,
          predicted90Days: predictedJobs90,
          confidence: jobsConfidence,
          trend: jobGrowthRate > 5 ? 'up' : jobGrowthRate < -5 ? 'down' : 'stable',
          factors: jobsFactors,
          recommendations: jobsRecommendations
        },
        demand: {
          metric: 'Market Demand',
          current: allJobs.filter(j => {
            const date = new Date(j.createdAt);
            const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
            return diffDays <= 30;
          }).length,
          predicted30Days: allJobs.filter(j => {
            const date = new Date(j.createdAt);
            const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
            return diffDays <= 30;
          }).length * 1.1,
          predicted90Days: allJobs.filter(j => {
            const date = new Date(j.createdAt);
            const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
            return diffDays <= 30;
          }).length * 3.2,
          confidence: 75,
          trend: 'up',
          factors: ['Market growing steadily'],
          recommendations: ['Prepare for increased demand']
        },
        market: {
          metric: 'Market Share',
          current: 0,
          predicted30Days: 0,
          predicted90Days: 0,
          confidence: 50,
          trend: 'stable',
          factors: [],
          recommendations: []
        },
        overall: {
          growthProjection,
          riskLevel,
          opportunityScore,
          keyFactors: [
            revenueGrowthRate > 0 ? 'Revenue trending upward' : 'Revenue needs attention',
            jobGrowthRate > 0 ? 'Job volume increasing' : 'Job volume stable',
            dataPoints >= 20 ? 'Sufficient data for predictions' : 'Limited historical data'
          ]
        }
      });
    } catch (error) {
      console.error('Failed to load predictions:', error);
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

  if (!predictions) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Brain className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No prediction data available</p>
        </CardContent>
      </Card>
    );
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return TrendUp;
      case 'down': return TrendDown;
      default: return ChartLine;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-500';
      case 'down': return 'text-red-500';
      default: return 'text-yellow-500';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      default: return 'text-red-500';
    }
  };

  const renderPrediction = (prediction: Prediction, icon: any) => {
    const TrendIcon = getTrendIcon(prediction.trend);
    return (
      <div className="p-4 rounded-lg bg-background/50 border border-border/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {icon({ className: 'w-5 h-5 text-primary' })}
            <h4 className="font-semibold">{prediction.metric}</h4>
          </div>
          <Badge variant="secondary">{prediction.confidence}% confidence</Badge>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Current</p>
            <p className="text-lg font-bold">
              {prediction.metric === 'Revenue' 
                ? `$${Math.round(prediction.current).toLocaleString()}`
                : Math.round(prediction.current)
              }
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">30 Days</p>
            <p className={`text-lg font-bold ${getTrendColor(prediction.trend)}`}>
              {prediction.metric === 'Revenue'
                ? `$${Math.round(prediction.predicted30Days).toLocaleString()}`
                : Math.round(prediction.predicted30Days)
              }
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">90 Days</p>
            <p className={`text-lg font-bold ${getTrendColor(prediction.trend)}`}>
              {prediction.metric === 'Revenue'
                ? `$${Math.round(prediction.predicted90Days).toLocaleString()}`
                : Math.round(prediction.predicted90Days)
              }
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <TrendIcon className={`w-4 h-4 ${getTrendColor(prediction.trend)}`} />
          <span className={`text-sm font-medium ${getTrendColor(prediction.trend)}`}>
            {prediction.trend === 'up' ? 'Trending Up' : prediction.trend === 'down' ? 'Trending Down' : 'Stable'}
          </span>
        </div>

        {prediction.recommendations.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs font-medium mb-2">Recommendations:</p>
            <ul className="space-y-1">
              {prediction.recommendations.map((rec, index) => (
                <li key={index} className="text-xs text-muted-foreground flex items-start gap-1">
                  <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" weight="duotone" />
          Predictive Analytics Engine
          <Badge variant="secondary" className="ml-2">
            AI-Powered
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Summary */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Growth Projection</p>
              <p className={`text-2xl font-bold ${predictions.overall.growthProjection >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {predictions.overall.growthProjection >= 0 ? '+' : ''}{predictions.overall.growthProjection.toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
              <Badge className={getRiskColor(predictions.overall.riskLevel)}>
                {predictions.overall.riskLevel.charAt(0).toUpperCase() + predictions.overall.riskLevel.slice(1)}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Opportunity Score</p>
              <div className="flex items-center gap-2">
                <Progress value={predictions.overall.opportunityScore} className="flex-1 h-2" />
                <span className="text-lg font-bold">{Math.round(predictions.overall.opportunityScore)}</span>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="jobs">Jobs</TabsTrigger>
            <TabsTrigger value="demand">Demand</TabsTrigger>
            <TabsTrigger value="market">Market</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {renderPrediction(predictions.revenue, CurrencyDollar)}
            {renderPrediction(predictions.jobs, Briefcase)}
            
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <h4 className="text-sm font-semibold mb-3">Key Factors</h4>
              <ul className="space-y-1">
                {predictions.overall.keyFactors.map((factor, index) => (
                  <li key={index} className="text-xs flex items-start gap-2">
                    <Sparkle className="w-3 h-3 mt-0.5 flex-shrink-0 text-blue-600" />
                    {factor}
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="revenue" className="mt-6">
            {renderPrediction(predictions.revenue, CurrencyDollar)}
          </TabsContent>

          <TabsContent value="jobs" className="mt-6">
            {renderPrediction(predictions.jobs, Briefcase)}
          </TabsContent>

          <TabsContent value="demand" className="mt-6">
            {renderPrediction(predictions.demand, Users)}
          </TabsContent>

          <TabsContent value="market" className="mt-6">
            {renderPrediction(predictions.market, ChartLine)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

