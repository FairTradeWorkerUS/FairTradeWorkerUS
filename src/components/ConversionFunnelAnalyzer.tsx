import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Funnel,
  TrendDown,
  TrendUp,
  Users,
  Target,
  CheckCircle,
  Warning,
  Sparkle,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ConversionFunnelAnalyzerProps {
  userRole?: 'homeowner' | 'contractor' | 'operator';
  timeRange?: '7d' | '30d' | '90d' | 'all';
}

interface FunnelStage {
  name: string;
  count: number;
  percentage: number;
  dropoff: number;
  avgTime: number; // in days
}

interface ConversionFunnel {
  stages: FunnelStage[];
  overall: {
    totalVisitors: number;
    totalConversions: number;
    conversionRate: number;
    avgTimeToConvert: number;
  };
  bottlenecks: {
    stage: string;
    dropoff: number;
    recommendations: string[];
  }[];
  insights: string[];
}

export function ConversionFunnelAnalyzer({
  userRole = 'operator',
  timeRange = '30d'
}: ConversionFunnelAnalyzerProps) {
  const [funnel, setFunnel] = useState<ConversionFunnel | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'stages' | 'bottlenecks' | 'insights'>('overview');

  useEffect(() => {
    loadFunnelData();
  }, [userRole, timeRange]);

  const loadFunnelData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      const now = new Date();
      const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : Infinity;
      const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

      // Filter data by time range
      const recentJobs = allJobs.filter(j => new Date(j.createdAt) >= cutoffDate);
      const recentUsers = allUsers.filter(u => new Date(u.createdAt) >= cutoffDate);

      // Calculate funnel stages
      // Stage 1: Visitors (users who signed up)
      const visitors = recentUsers.length;

      // Stage 2: Active Users (users who posted or bid on jobs)
      const activeUsers = new Set<string>();
      recentJobs.forEach(job => {
        if (job.homeownerId) activeUsers.add(job.homeownerId);
        if (job.contractorId) activeUsers.add(job.contractorId);
        (job.bids || []).forEach(bid => {
          if (bid.contractorId) activeUsers.add(bid.contractorId);
        });
      });
      const activeCount = activeUsers.size;

      // Stage 3: Job Posters (homeowners who posted jobs)
      const jobPosters = new Set(recentJobs.map(j => j.homeownerId).filter((id): id is string => !!id));
      const postersCount = jobPosters.size;

      // Stage 4: Jobs with Bids
      const jobsWithBids = recentJobs.filter(j => (j.bids || []).length > 0);
      const jobsWithBidsCount = jobsWithBids.length;

      // Stage 5: Jobs with Accepted Bids
      const jobsWithAcceptedBids = recentJobs.filter(j => j.contractorId && (j.status !== 'bidding' && j.status !== 'posted'));
      const acceptedCount = jobsWithAcceptedBids.length;

      // Stage 6: Completed Jobs
      const completedJobs = recentJobs.filter(j => j.status === 'completed');
      const completedCount = completedJobs.length;

      // Calculate stages
      const stages: FunnelStage[] = [
        {
          name: 'Visitors',
          count: visitors,
          percentage: 100,
          dropoff: 0,
          avgTime: 0
        },
        {
          name: 'Active Users',
          count: activeCount,
          percentage: visitors > 0 ? (activeCount / visitors) * 100 : 0,
          dropoff: visitors > 0 ? ((visitors - activeCount) / visitors) * 100 : 0,
          avgTime: 1
        },
        {
          name: 'Job Posters',
          count: postersCount,
          percentage: activeCount > 0 ? (postersCount / activeCount) * 100 : 0,
          dropoff: activeCount > 0 ? ((activeCount - postersCount) / activeCount) * 100 : 0,
          avgTime: 2
        },
        {
          name: 'Jobs with Bids',
          count: jobsWithBidsCount,
          percentage: postersCount > 0 ? (jobsWithBidsCount / postersCount) * 100 : 0,
          dropoff: postersCount > 0 ? ((postersCount - jobsWithBidsCount) / postersCount) * 100 : 0,
          avgTime: 3
        },
        {
          name: 'Accepted Bids',
          count: acceptedCount,
          percentage: jobsWithBidsCount > 0 ? (acceptedCount / jobsWithBidsCount) * 100 : 0,
          dropoff: jobsWithBidsCount > 0 ? ((jobsWithBidsCount - acceptedCount) / jobsWithBidsCount) * 100 : 0,
          avgTime: 5
        },
        {
          name: 'Completed',
          count: completedCount,
          percentage: acceptedCount > 0 ? (completedCount / acceptedCount) * 100 : 0,
          dropoff: acceptedCount > 0 ? ((acceptedCount - completedCount) / acceptedCount) * 100 : 0,
          avgTime: 7
        }
      ];

      // Calculate overall metrics
      const totalConversions = completedCount;
      const conversionRate = visitors > 0 ? (totalConversions / visitors) * 100 : 0;
      
      // Calculate average time to convert
      const conversionTimes = completedJobs
        .map(job => {
          const created = new Date(job.createdAt);
          const completed = new Date(job.completedAt || job.createdAt);
          return (completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
        })
        .filter(t => t > 0);
      const avgTimeToConvert = conversionTimes.length > 0
        ? conversionTimes.reduce((sum, t) => sum + t, 0) / conversionTimes.length
        : 0;

      // Identify bottlenecks
      const bottlenecks: { stage: string; dropoff: number; recommendations: string[] }[] = [];
      
      stages.forEach((stage, index) => {
        if (index > 0 && stage.dropoff > 50) {
          const recommendations: string[] = [];
          
          if (stage.name === 'Active Users') {
            recommendations.push('Improve onboarding to encourage first job post or bid');
            recommendations.push('Send welcome emails with job posting tips');
          } else if (stage.name === 'Job Posters') {
            recommendations.push('Simplify job posting process');
            recommendations.push('Add job posting incentives or promotions');
          } else if (stage.name === 'Jobs with Bids') {
            recommendations.push('Improve contractor matching algorithm');
            recommendations.push('Notify more contractors about new jobs');
          } else if (stage.name === 'Accepted Bids') {
            recommendations.push('Help homeowners evaluate bids more effectively');
            recommendations.push('Improve bid quality and contractor profiles');
          } else if (stage.name === 'Completed') {
            recommendations.push('Improve project management tools');
            recommendations.push('Add completion incentives');
          }
          
          bottlenecks.push({
            stage: stage.name,
            dropoff: stage.dropoff,
            recommendations
          });
        }
      });

      // Generate insights
      const insights: string[] = [];
      
      if (conversionRate < 5) {
        insights.push(`Low overall conversion rate: ${conversionRate.toFixed(1)}% - focus on improving funnel efficiency`);
      } else if (conversionRate > 20) {
        insights.push(`Strong conversion rate: ${conversionRate.toFixed(1)}% - maintain current strategies`);
      }
      
      if (bottlenecks.length > 0) {
        const topBottleneck = bottlenecks.sort((a, b) => b.dropoff - a.dropoff)[0];
        insights.push(`Major bottleneck at "${topBottleneck.stage}" stage with ${topBottleneck.dropoff.toFixed(1)}% dropoff`);
      }
      
      if (avgTimeToConvert > 14) {
        insights.push(`Average time to convert: ${avgTimeToConvert.toFixed(1)} days - consider ways to accelerate`);
      }

      if (insights.length === 0) {
        insights.push('Funnel performance looks healthy');
        insights.push('Continue monitoring for optimization opportunities');
      }

      setFunnel({
        stages,
        overall: {
          totalVisitors: visitors,
          totalConversions: totalConversions,
          conversionRate,
          avgTimeToConvert
        },
        bottlenecks,
        insights
      });
    } catch (error) {
      console.error('Failed to load funnel data:', error);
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

  if (!funnel) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Funnel className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No funnel data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Funnel className="w-5 h-5 text-primary" weight="duotone" />
          Conversion Funnel Analyzer
          <Badge variant={funnel.overall.conversionRate > 10 ? 'default' : 'destructive'}>
            {funnel.overall.conversionRate.toFixed(1)}% conversion
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Metrics */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Visitors</p>
              <p className="text-3xl font-bold">{funnel.overall.totalVisitors}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Conversions</p>
              <p className="text-3xl font-bold">{funnel.overall.totalConversions}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Conversion Rate</p>
              <p className="text-3xl font-bold">{funnel.overall.conversionRate.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg Time to Convert</p>
              <p className="text-3xl font-bold">{funnel.overall.avgTimeToConvert.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">days</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="stages">Stages</TabsTrigger>
            <TabsTrigger value="bottlenecks">Bottlenecks</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Funnel Visualization */}
            <div className="space-y-2">
              {funnel.stages.map((stage, index) => (
                <div key={index} className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{stage.name}</span>
                      <Badge variant="secondary">{stage.count}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">
                        {stage.percentage.toFixed(1)}%
                      </span>
                      {index > 0 && stage.dropoff > 0 && (
                        <span className="text-xs text-red-500 flex items-center gap-1">
                          <TrendDown className="w-3 h-3" />
                          {stage.dropoff.toFixed(1)}% dropoff
                        </span>
                      )}
                    </div>
                  </div>
                  <Progress value={stage.percentage} className="h-8" />
                  {index < funnel.stages.length - 1 && (
                    <div className="flex justify-center my-1">
                      <ArrowDown className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stages" className="space-y-4 mt-6">
            {funnel.stages.map((stage, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{stage.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      Stage {index + 1} of {funnel.stages.length}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{stage.count}</p>
                    <p className="text-xs text-muted-foreground">{stage.percentage.toFixed(1)}%</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Dropoff Rate</p>
                    <p className="text-lg font-semibold">{stage.dropoff.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Time</p>
                    <p className="text-lg font-semibold">{stage.avgTime} days</p>
                  </div>
                </div>
                
                <Progress value={stage.percentage} className="h-2 mt-3" />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="bottlenecks" className="space-y-4 mt-6">
            {funnel.bottlenecks.length > 0 ? (
              funnel.bottlenecks.map((bottleneck, index) => (
                <div key={index} className="p-4 rounded-lg bg-red-500/10 border-2 border-red-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-red-600">{bottleneck.stage}</h4>
                    <Badge className="bg-red-500">{bottleneck.dropoff.toFixed(1)}% dropoff</Badge>
                  </div>
                  
                  <div className="pt-3 border-t">
                    <p className="text-xs font-medium mb-2">Recommendations:</p>
                    <ul className="space-y-1">
                      {bottleneck.recommendations.map((rec, rIndex) => (
                        <li key={rIndex} className="text-sm flex items-start gap-2">
                          <Sparkle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No major bottlenecks detected - funnel is performing well!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {funnel.insights.length > 0 ? (
              <div className="space-y-2">
                {funnel.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Target className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <Warning className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Not enough data to generate insights</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

