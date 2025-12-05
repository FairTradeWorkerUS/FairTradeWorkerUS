import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Sparkle,
  TrendUp,
  Target,
  CheckCircle,
  Warning,
  Lightbulb,
  ChartLine,
  CurrencyDollar,
  Clock,
  Users,
  Star
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface JobOptimizationEngineProps {
  jobId?: string;
  userId?: string;
  optimizeFor?: 'visibility' | 'bids' | 'completion' | 'all';
}

interface Optimization {
  area: string;
  current: string | number;
  recommended: string | number;
  impact: 'high' | 'medium' | 'low';
  score: number; // 0-100
  reasoning: string;
  action: string;
}

interface JobOptimization {
  overall: {
    currentScore: number;
    optimizedScore: number;
    improvement: number;
    priority: 'high' | 'medium' | 'low';
  };
  optimizations: Optimization[];
  recommendations: string[];
  estimatedImpact: {
    visibility: number;
    bidIncrease: number;
    completionRate: number;
  };
}

export function JobOptimizationEngine({
  jobId,
  userId,
  optimizeFor = 'all'
}: JobOptimizationEngineProps) {
  const [optimization, setOptimization] = useState<JobOptimization | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'optimizations' | 'impact' | 'recommendations'>('overview');

  useEffect(() => {
    loadOptimization();
  }, [jobId, userId, optimizeFor]);

  const loadOptimization = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Get job(s) to optimize
      let jobs: Job[] = [];
      if (jobId) {
        const job = allJobs.find(j => j.id === jobId);
        if (job) jobs = [job];
      } else if (userId) {
        jobs = allJobs.filter(j => j.homeownerId === userId && (j.status === 'bidding' || j.status === 'posted'));
      } else {
        jobs = allJobs.filter(j => j.status === 'bidding' || j.status === 'posted').slice(0, 1);
      }

      if (jobs.length === 0) {
        setOptimization(null);
        return;
      }

      const job = jobs[0];
      const optimizations: Optimization[] = [];
      
      // Analyze similar successful jobs
      const similarJobs = allJobs.filter(j => 
        j.serviceCategory === job.serviceCategory &&
        j.status === 'completed' &&
        j.id !== job.id
      );

      // Title optimization
      const titleLength = (job.title || '').length;
      let titleScore = 50;
      if (titleLength < 20) {
        titleScore = 30;
        optimizations.push({
          area: 'Title',
          current: job.title || 'No title',
          recommended: `${job.title || 'Job'} - ${job.serviceCategory || 'Service'}`,
          impact: 'high',
          score: 30,
          reasoning: 'Title is too short - add more descriptive details',
          action: 'Expand title to 30-60 characters with key details'
        });
      } else if (titleLength > 80) {
        titleScore = 40;
        optimizations.push({
          area: 'Title',
          current: job.title || 'No title',
          recommended: (job.title || '').substring(0, 60) + '...',
          impact: 'medium',
          score: 40,
          reasoning: 'Title is too long - may be truncated in listings',
          action: 'Shorten title to 60 characters or less'
        });
      }

      // Description optimization
      const descLength = (job.description || '').length;
      let descScore = 50;
      if (descLength < 100) {
        descScore = 25;
        optimizations.push({
          area: 'Description',
          current: `${descLength} characters`,
          recommended: '200-500 characters',
          impact: 'high',
          score: 25,
          reasoning: 'Description is too brief - contractors need more details',
          action: 'Add detailed description including scope, location details, and requirements'
        });
      } else if (descLength > 1000) {
        descScore = 40;
        optimizations.push({
          area: 'Description',
          current: `${descLength} characters`,
          recommended: '500-800 characters',
          impact: 'medium',
          score: 40,
          reasoning: 'Description may be too long - key details may be missed',
          action: 'Condense to essential information, use bullet points'
        });
      }

      // Budget optimization
      const cost = job.estimatedCost || job.actualCost;
      if (cost) {
        const jobValue = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        const similarAvg = similarJobs.length > 0
          ? similarJobs.reduce((sum, j) => {
              const c = j.estimatedCost || j.actualCost;
              if (!c) return sum;
              const v = typeof c === 'object' ? (c.min + c.max) / 2 : c;
              return sum + (typeof v === 'number' ? v : 0);
            }, 0) / similarJobs.length
          : 0;

        if (similarAvg > 0) {
          const diff = Math.abs(jobValue - similarAvg) / similarAvg;
          if (diff > 0.3) {
            optimizations.push({
              area: 'Budget',
              current: `$${Math.round(jobValue).toLocaleString()}`,
              recommended: `$${Math.round(similarAvg).toLocaleString()} (market avg)`,
              impact: diff > 0.5 ? 'high' : 'medium',
              score: Math.max(20, 50 - (diff * 100)),
              reasoning: `Budget is ${diff > 0 ? 'above' : 'below'} market average by ${Math.round(diff * 100)}%`,
              action: diff > 0 ? 'Consider if budget is realistic for market' : 'Budget may be too low - may attract lower quality bids'
            });
          }
        }
      } else {
        optimizations.push({
          area: 'Budget',
          current: 'Not set',
          recommended: 'Set budget range',
          impact: 'high',
          score: 10,
          reasoning: 'Jobs with budgets receive 3x more bids',
          action: 'Add estimated budget range to improve bid quality'
        });
      }

      // Timeline optimization
      if (!job.scheduledEnd) {
        optimizations.push({
          area: 'Timeline',
          current: 'Not specified',
          recommended: 'Set target completion date',
          impact: 'medium',
          score: 30,
          reasoning: 'Clear timelines help contractors plan and bid accurately',
          action: 'Add target completion date or timeline preference'
        });
      }

      // Category optimization
      if (!job.serviceCategory) {
        optimizations.push({
          area: 'Category',
          current: 'Not categorized',
          recommended: 'Select service category',
          impact: 'high',
          score: 15,
          reasoning: 'Categorized jobs are 5x more visible to relevant contractors',
          action: 'Select appropriate service category'
        });
      }

      // Location optimization
      if (!job.address?.city && !job.address?.zip) {
        optimizations.push({
          area: 'Location',
          current: 'Incomplete',
          recommended: 'Add city/zip code',
          impact: 'high',
          score: 20,
          reasoning: 'Complete location information improves contractor matching',
          action: 'Add city and zip code for better visibility'
        });
      }

      // Calculate overall scores
      const scores = [titleScore, descScore, ...optimizations.map(o => o.score)];
      const currentScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;
      
      // Apply optimizations
      const optimizedScores = optimizations.map(o => {
        if (o.area === 'Title' && o.score < 50) return 80;
        if (o.area === 'Description' && o.score < 50) return 75;
        if (o.area === 'Budget' && o.score < 50) return 70;
        if (o.area === 'Timeline' && o.score < 50) return 70;
        if (o.area === 'Category' && o.score < 50) return 85;
        if (o.area === 'Location' && o.score < 50) return 80;
        return o.score;
      });
      
      const optimizedScore = [...scores.filter((_, i) => i < 2), ...optimizedScores]
        .reduce((sum, s) => sum + s, 0) / (2 + optimizedScores.length);
      
      const improvement = optimizedScore - currentScore;
      
      // Estimate impact
      const visibilityIncrease = improvement > 20 ? 50 : improvement > 10 ? 30 : 15;
      const bidIncrease = improvement > 20 ? 40 : improvement > 10 ? 25 : 10;
      const completionRateIncrease = improvement > 20 ? 15 : improvement > 10 ? 8 : 3;

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (optimizations.filter(o => o.impact === 'high').length > 0) {
        recommendations.push('Address high-impact optimizations first for maximum improvement');
      }
      
      if (optimizations.filter(o => o.area === 'Description').length > 0) {
        recommendations.push('Add detailed description with specific requirements and preferences');
      }
      
      if (optimizations.filter(o => o.area === 'Budget').length > 0) {
        recommendations.push('Research market rates and set realistic budget expectations');
      }
      
      if (optimizations.length === 0) {
        recommendations.push('Job is well-optimized - maintain current quality');
      }

      setOptimization({
        overall: {
          currentScore,
          optimizedScore,
          improvement,
          priority: improvement > 20 ? 'high' : improvement > 10 ? 'medium' : 'low'
        },
        optimizations,
        recommendations,
        estimatedImpact: {
          visibility: visibilityIncrease,
          bidIncrease,
          completionRate: completionRateIncrease
        }
      });
    } catch (error) {
      console.error('Failed to load optimization:', error);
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

  if (!optimization) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Sparkle className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No optimization data available</p>
        </CardContent>
      </Card>
    );
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-orange-600 bg-orange-500/10 border-orange-500/20';
      default: return 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkle className="w-5 h-5 text-primary" weight="duotone" />
          Job Optimization Engine
          <Badge variant={optimization.overall.priority === 'high' ? 'destructive' : optimization.overall.priority === 'medium' ? 'default' : 'secondary'}>
            {optimization.overall.improvement > 0 ? '+' : ''}{optimization.overall.improvement.toFixed(1)}% improvement
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Score */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Current Score</p>
              <p className="text-3xl font-bold">{optimization.overall.currentScore.toFixed(0)}</p>
              <Progress value={optimization.overall.currentScore} className="h-2 mt-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Optimized Score</p>
              <p className="text-3xl font-bold text-green-500">{optimization.overall.optimizedScore.toFixed(0)}</p>
              <Progress value={optimization.overall.optimizedScore} className="h-2 mt-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Potential Improvement</p>
              <p className="text-3xl font-bold">{optimization.overall.improvement.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground mt-1">
                {optimization.overall.priority === 'high' ? 'High priority' : optimization.overall.priority === 'medium' ? 'Medium priority' : 'Low priority'}
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="optimizations">Optimizations</TabsTrigger>
            <TabsTrigger value="impact">Impact</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Top Optimizations */}
            {optimization.optimizations
              .sort((a, b) => b.score - a.score)
              .slice(0, 3)
              .map((opt, index) => (
                <div key={index} className={`p-4 rounded-lg border-2 ${getImpactColor(opt.impact)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{opt.area}</h4>
                    <Badge variant={opt.impact === 'high' ? 'destructive' : opt.impact === 'medium' ? 'default' : 'secondary'}>
                      {opt.impact} impact
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-2">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Current</p>
                      <p className="text-sm">{String(opt.current).substring(0, 50)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Recommended</p>
                      <p className="text-sm font-semibold">{String(opt.recommended).substring(0, 50)}</p>
                    </div>
                  </div>
                  <Progress value={opt.score} className="h-2" />
                </div>
              ))}
          </TabsContent>

          <TabsContent value="optimizations" className="space-y-4 mt-6">
            {optimization.optimizations.map((opt, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${getImpactColor(opt.impact)}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{opt.area}</h4>
                    <p className="text-xs text-muted-foreground">Score: {opt.score}/100</p>
                  </div>
                  <Badge variant={opt.impact === 'high' ? 'destructive' : opt.impact === 'medium' ? 'default' : 'secondary'}>
                    {opt.impact} impact
                  </Badge>
                </div>
                
                <div className="space-y-2 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current</p>
                    <p className="text-sm bg-background/50 p-2 rounded">{String(opt.current)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Recommended</p>
                    <p className="text-sm font-semibold bg-green-500/10 p-2 rounded">{String(opt.recommended)}</p>
                  </div>
                </div>
                
                <div className="pt-3 border-t">
                  <p className="text-xs font-medium mb-1">Reasoning:</p>
                  <p className="text-xs text-muted-foreground mb-2">{opt.reasoning}</p>
                  <p className="text-xs font-medium mb-1">Action:</p>
                  <p className="text-xs text-muted-foreground">{opt.action}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="impact" className="space-y-4 mt-6">
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <h4 className="text-sm font-semibold mb-3">Estimated Impact</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Visibility Increase</p>
                  <p className="text-2xl font-bold text-blue-600">+{optimization.estimatedImpact.visibility}%</p>
                  <Progress value={optimization.estimatedImpact.visibility} className="h-2 mt-2" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Bid Increase</p>
                  <p className="text-2xl font-bold text-green-600">+{optimization.estimatedImpact.bidIncrease}%</p>
                  <Progress value={optimization.estimatedImpact.bidIncrease} className="h-2 mt-2" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Completion Rate</p>
                  <p className="text-2xl font-bold text-purple-600">+{optimization.estimatedImpact.completionRate}%</p>
                  <Progress value={optimization.estimatedImpact.completionRate * 5} className="h-2 mt-2" />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4 mt-6">
            {optimization.recommendations.length > 0 ? (
              <div className="space-y-2">
                {optimization.recommendations.map((rec, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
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

