import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import {
  ChartLine,
  TrendUp,
  TrendDown,
  BarChart,
  PieChart,
  MapPin,
  Calendar,
  CurrencyDollar,
  Users,
  Clock,
  Lightning,
  Target,
  Sparkle,
  Warning,
  CheckCircle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface JobMarketIntelligenceProps {
  serviceCategory?: string;
  location?: { state?: string; city?: string };
  timeRange?: '7d' | '30d' | '90d' | '1y' | 'all';
}

interface MarketMetrics {
  totalJobs: number;
  averageBudget: number;
  medianBudget: number;
  jobGrowthRate: number;
  competitionLevel: number;
  averageBidsPerJob: number;
  completionRate: number;
  averageCompletionTime: number;
  topServices: Array<{ service: string; count: number; avgValue: number }>;
  priceTrends: Array<{ date: string; average: number }>;
  demandForecast: {
    next30Days: number;
    next90Days: number;
    confidence: number;
  };
  marketInsights: string[];
}

export function JobMarketIntelligence({ 
  serviceCategory, 
  location, 
  timeRange = '30d' 
}: JobMarketIntelligenceProps) {
  const [metrics, setMetrics] = useState<MarketMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'forecast' | 'insights'>('overview');

  useEffect(() => {
    loadMarketData();
  }, [serviceCategory, location, timeRange]);

  const loadMarketData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      // Calculate time range filter
      const timeFilter = (job: Job) => {
        const jobDate = new Date(job.createdAt);
        const diffMs = now.getTime() - jobDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        
        switch (timeRange) {
          case '7d': return diffDays <= 7;
          case '30d': return diffDays <= 30;
          case '90d': return diffDays <= 90;
          case '1y': return diffDays <= 365;
          default: return true;
        }
      };

      // Filter jobs
      let filteredJobs = allJobs.filter(timeFilter);
      
      if (serviceCategory) {
        filteredJobs = filteredJobs.filter(j => 
          j.categoryId === serviceCategory || j.serviceCategory === serviceCategory
        );
      }
      
      if (location?.state) {
        filteredJobs = filteredJobs.filter(j => j.address.state === location.state);
      }
      
      if (location?.city) {
        filteredJobs = filteredJobs.filter(j => j.address.city === location.city);
      }

      // Calculate metrics
      const budgets = filteredJobs
        .map(j => {
          const cost = j.estimatedCost;
          if (!cost) return null;
          return typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        })
        .filter((b): b is number => b !== null && b > 0);

      const averageBudget = budgets.length > 0
        ? budgets.reduce((sum, b) => sum + b, 0) / budgets.length
        : 0;

      const sortedBudgets = [...budgets].sort((a, b) => a - b);
      const medianBudget = sortedBudgets.length > 0
        ? (sortedBudgets.length % 2 === 0
          ? (sortedBudgets[sortedBudgets.length / 2 - 1] + sortedBudgets[sortedBudgets.length / 2]) / 2
          : sortedBudgets[Math.floor(sortedBudgets.length / 2)])
        : 0;

      // Calculate growth rate (compare first half vs second half of time range)
      const sortedByDate = [...filteredJobs].sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const midpoint = Math.floor(sortedByDate.length / 2);
      const firstHalf = sortedByDate.slice(0, midpoint);
      const secondHalf = sortedByDate.slice(midpoint);
      const jobGrowthRate = firstHalf.length > 0
        ? ((secondHalf.length - firstHalf.length) / firstHalf.length) * 100
        : 0;

      // Calculate competition level
      const totalBids = filteredJobs.reduce((sum, j) => sum + (j.bids?.length || 0), 0);
      const averageBidsPerJob = filteredJobs.length > 0 ? totalBids / filteredJobs.length : 0;
      const competitionLevel = averageBidsPerJob < 2 ? 1 : averageBidsPerJob < 5 ? 2 : 3;

      // Calculate completion rate
      const completedJobs = filteredJobs.filter(j => j.status === 'completed');
      const completionRate = filteredJobs.length > 0
        ? (completedJobs.length / filteredJobs.length) * 100
        : 0;

      // Calculate average completion time
      const completionTimes = completedJobs
        .filter(j => j.createdAt && j.completedAt)
        .map(j => {
          const start = new Date(j.createdAt).getTime();
          const end = new Date(j.completedAt!).getTime();
          return (end - start) / (1000 * 60 * 60 * 24); // days
        });
      const averageCompletionTime = completionTimes.length > 0
        ? completionTimes.reduce((sum, t) => sum + t, 0) / completionTimes.length
        : 0;

      // Top services
      const serviceCounts: Record<string, { count: number; totalValue: number }> = {};
      filteredJobs.forEach(job => {
        const service = job.serviceCategory || job.categoryId || 'Other';
        const cost = job.estimatedCost;
        const value = cost ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost) : 0;
        
        if (!serviceCounts[service]) {
          serviceCounts[service] = { count: 0, totalValue: 0 };
        }
        serviceCounts[service].count++;
        serviceCounts[service].totalValue += value;
      });

      const topServices = Object.entries(serviceCounts)
        .map(([service, data]) => ({
          service,
          count: data.count,
          avgValue: data.count > 0 ? data.totalValue / data.count : 0
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Price trends (daily averages over time)
      const priceTrends: Record<string, number[]> = {};
      filteredJobs.forEach(job => {
        const date = new Date(job.createdAt).toISOString().split('T')[0];
        const cost = job.estimatedCost;
        const value = cost ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost) : 0;
        
        if (value > 0) {
          if (!priceTrends[date]) priceTrends[date] = [];
          priceTrends[date].push(value);
        }
      });

      const priceTrendArray = Object.entries(priceTrends)
        .map(([date, values]) => ({
          date,
          average: values.reduce((sum, v) => sum + v, 0) / values.length
        }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-30); // Last 30 data points

      // Demand forecast (simple projection based on growth rate)
      const dailyAverage = filteredJobs.length / (timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365);
      const next30Days = dailyAverage * 30 * (1 + jobGrowthRate / 100);
      const next90Days = dailyAverage * 90 * (1 + jobGrowthRate / 100);
      const confidence = filteredJobs.length >= 10 ? 85 : filteredJobs.length >= 5 ? 70 : 50;

      // Market insights
      const insights: string[] = [];
      if (jobGrowthRate > 20) {
        insights.push(`Strong growth: Jobs increased by ${jobGrowthRate.toFixed(1)}% in this period`);
      } else if (jobGrowthRate < -10) {
        insights.push(`Declining market: Jobs decreased by ${Math.abs(jobGrowthRate).toFixed(1)}%`);
      }
      
      if (competitionLevel >= 3) {
        insights.push(`High competition: Average ${averageBidsPerJob.toFixed(1)} bids per job`);
      } else if (competitionLevel <= 1) {
        insights.push(`Low competition: Great opportunity for contractors`);
      }
      
      if (completionRate > 90) {
        insights.push(`Excellent completion rate: ${completionRate.toFixed(1)}% of jobs completed`);
      }
      
      if (averageBudget > medianBudget * 1.2) {
        insights.push(`Premium market: Average job value is ${((averageBudget / medianBudget - 1) * 100).toFixed(0)}% above median`);
      }

      setMetrics({
        totalJobs: filteredJobs.length,
        averageBudget,
        medianBudget,
        jobGrowthRate,
        competitionLevel,
        averageBidsPerJob,
        completionRate,
        averageCompletionTime,
        topServices,
        priceTrends: priceTrendArray,
        demandForecast: {
          next30Days: Math.round(next30Days),
          next90Days: Math.round(next90Days),
          confidence
        },
        marketInsights: insights
      });
    } catch (error) {
      console.error('Failed to load market data:', error);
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

  if (!metrics) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartLine className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No market data available</p>
        </CardContent>
      </Card>
    );
  }

  const getCompetitionLabel = (level: number) => {
    switch (level) {
      case 1: return { label: 'Low', color: 'text-green-500' };
      case 2: return { label: 'Medium', color: 'text-yellow-500' };
      case 3: return { label: 'High', color: 'text-red-500' };
      default: return { label: 'Unknown', color: 'text-muted-foreground' };
    }
  };

  const competition = getCompetitionLabel(metrics.competitionLevel);

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
            Job Market Intelligence
          </CardTitle>
          <Badge variant="secondary">
            {timeRange === '7d' ? '7 Days' : timeRange === '30d' ? '30 Days' : timeRange === '90d' ? '90 Days' : timeRange === '1y' ? '1 Year' : 'All Time'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center gap-2 mb-1">
                  <Briefcase className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-muted-foreground">Total Jobs</span>
                </div>
                <p className="text-2xl font-bold">{metrics.totalJobs.toLocaleString()}</p>
              </div>
              
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center gap-2 mb-1">
                  <CurrencyDollar className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-muted-foreground">Avg Budget</span>
                </div>
                <p className="text-2xl font-bold">${Math.round(metrics.averageBudget).toLocaleString()}</p>
              </div>
              
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-purple-500" />
                  <span className="text-xs text-muted-foreground">Avg Bids</span>
                </div>
                <p className="text-2xl font-bold">{metrics.averageBidsPerJob.toFixed(1)}</p>
              </div>
              
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-orange-500" />
                  <span className="text-xs text-muted-foreground">Completion</span>
                </div>
                <p className="text-2xl font-bold">{metrics.completionRate.toFixed(0)}%</p>
              </div>
            </div>

            {/* Growth & Competition */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Growth Rate</span>
                  {metrics.jobGrowthRate >= 0 ? (
                    <TrendUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <p className={`text-2xl font-bold ${metrics.jobGrowthRate >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {metrics.jobGrowthRate >= 0 ? '+' : ''}{metrics.jobGrowthRate.toFixed(1)}%
                </p>
              </div>
              
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Competition Level</span>
                  <Badge className={competition.color}>{competition.label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {metrics.averageBidsPerJob.toFixed(1)} bids per job on average
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6 mt-6">
            {/* Top Services */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Top Services</h4>
              <div className="space-y-2">
                {metrics.topServices.slice(0, 5).map((service, index) => (
                  <div key={index} className="p-3 rounded-lg bg-background/50 border border-border/50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{service.service}</span>
                      <Badge variant="secondary">{service.count} jobs</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Avg value: ${Math.round(service.avgValue).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="forecast" className="space-y-6 mt-6">
            {/* Demand Forecast */}
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-start gap-2 mb-3">
                <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                  Demand Forecast
                </h4>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Next 30 Days</span>
                    <span className="text-lg font-bold">{metrics.demandForecast.next30Days} jobs</span>
                  </div>
                  <Progress value={Math.min(100, (metrics.demandForecast.next30Days / 100) * 100)} className="h-2" />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Next 90 Days</span>
                    <span className="text-lg font-bold">{metrics.demandForecast.next90Days} jobs</span>
                  </div>
                  <Progress value={Math.min(100, (metrics.demandForecast.next90Days / 300) * 100)} className="h-2" />
                </div>
                
                <div className="pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-600" />
                    <span className="text-xs text-blue-600 dark:text-blue-500">
                      Confidence: {metrics.demandForecast.confidence}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {metrics.marketInsights.length > 0 ? (
              <div className="space-y-2">
                {metrics.marketInsights.map((insight, index) => (
                  <div key={index} className="p-3 rounded-lg bg-background/50 border border-border/50 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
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

