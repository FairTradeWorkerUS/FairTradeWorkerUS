import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartLine,
  Users,
  CurrencyDollar,
  Briefcase,
  TrendUp,
  Target,
  Sparkle,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ExecutiveDashboardProps {
  timeRange?: '7d' | '30d' | '90d' | '1y';
}

interface ExecutiveMetrics {
  overview: {
    totalRevenue: number;
    totalJobs: number;
    activeUsers: number;
    completionRate: number;
    revenueGrowth: number;
    jobGrowth: number;
    userGrowth: number;
  };
  kpis: {
    name: string;
    value: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  }[];
  trends: {
    revenue: { current: number; previous: number; change: number };
    jobs: { current: number; previous: number; change: number };
    users: { current: number; previous: number; change: number };
  };
  insights: string[];
}

export function ExecutiveDashboard({
  timeRange = '30d'
}: ExecutiveDashboardProps) {
  const [metrics, setMetrics] = useState<ExecutiveMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'kpis' | 'trends' | 'insights'>('overview');

  useEffect(() => {
    loadMetrics();
  }, [timeRange]);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      const now = new Date();
      
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
      const currentPeriod = allJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= days / 2;
      });

      const previousPeriod = allJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays > days / 2 && diffDays <= days;
      });

      // Calculate revenue
      const calculateRevenue = (jobs: Job[]) => {
        return jobs
          .filter(j => j.status === 'completed')
          .reduce((sum, job) => {
            const cost = job.estimatedCost || job.actualCost;
            if (!cost) return sum;
            const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
            return sum + (typeof value === 'number' ? value : 0);
          }, 0);
      };

      const revenueCurrent = calculateRevenue(currentPeriod);
      const revenuePrevious = calculateRevenue(previousPeriod);
      const revenueGrowth = revenuePrevious > 0 ? ((revenueCurrent - revenuePrevious) / revenuePrevious) * 100 : 0;

      const jobsCurrent = currentPeriod.length;
      const jobsPrevious = previousPeriod.length;
      const jobGrowth = jobsPrevious > 0 ? ((jobsCurrent - jobsPrevious) / jobsPrevious) * 100 : 0;

      const usersCurrent = new Set(currentPeriod.map(j => j.homeownerId).concat(currentPeriod.map(j => j.contractorId).filter((id): id is string => !!id))).size;
      const usersPrevious = new Set(previousPeriod.map(j => j.homeownerId).concat(previousPeriod.map(j => j.contractorId).filter((id): id is string => !!id))).size;
      const userGrowth = usersPrevious > 0 ? ((usersCurrent - usersPrevious) / usersPrevious) * 100 : 0;

      const completedCurrent = currentPeriod.filter(j => j.status === 'completed').length;
      const completionRate = currentPeriod.length > 0 ? (completedCurrent / currentPeriod.length) * 100 : 0;

      const totalRevenue = allJobs
        .filter(j => j.status === 'completed')
        .reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);

      const totalJobs = allJobs.length;
      const activeUsers = allUsers.filter(u => {
        const userJobs = allJobs.filter(j => j.homeownerId === u.id || j.contractorId === u.id);
        return userJobs.length > 0;
      }).length;

      // KPIs
      const kpis: Array<{
        name: string;
        value: number;
        change: number;
        trend: 'up' | 'down' | 'stable';
      }> = [
        {
          name: 'Revenue',
          value: revenueCurrent,
          change: revenueGrowth,
          trend: revenueGrowth > 5 ? 'up' : revenueGrowth < -5 ? 'down' : 'stable'
        },
        {
          name: 'Jobs',
          value: jobsCurrent,
          change: jobGrowth,
          trend: jobGrowth > 5 ? 'up' : jobGrowth < -5 ? 'down' : 'stable'
        },
        {
          name: 'Active Users',
          value: usersCurrent,
          change: userGrowth,
          trend: userGrowth > 5 ? 'up' : userGrowth < -5 ? 'down' : 'stable'
        },
        {
          name: 'Completion Rate',
          value: completionRate,
          change: 0,
          trend: 'stable'
        }
      ];

      // Generate insights
      const insights: string[] = [];
      
      if (revenueGrowth > 20) {
        insights.push(`Strong revenue growth: ${revenueGrowth.toFixed(1)}% - excellent performance`);
      } else if (revenueGrowth < -10) {
        insights.push(`Revenue declining: ${Math.abs(revenueGrowth).toFixed(1)}% - review strategy`);
      }

      if (jobGrowth > 20) {
        insights.push(`Job volume increased ${jobGrowth.toFixed(1)}% - market expansion`);
      }

      if (completionRate > 80) {
        insights.push(`High completion rate: ${completionRate.toFixed(1)}% - strong execution`);
      }

      if (insights.length === 0) {
        insights.push('Platform performance is stable');
        insights.push('Monitor key metrics for opportunities');
      }

      setMetrics({
        overview: {
          totalRevenue,
          totalJobs,
          activeUsers,
          completionRate,
          revenueGrowth,
          jobGrowth,
          userGrowth
        },
        kpis,
        trends: {
          revenue: { current: revenueCurrent, previous: revenuePrevious, change: revenueGrowth },
          jobs: { current: jobsCurrent, previous: jobsPrevious, change: jobGrowth },
          users: { current: usersCurrent, previous: usersPrevious, change: userGrowth }
        },
        insights
      });
    } catch (error) {
      console.error('Failed to load metrics:', error);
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
          <p className="text-muted-foreground">No metrics available</p>
        </CardContent>
      </Card>
    );
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendUp className="w-5 h-5 text-green-500" />;
      case 'down': return <ArrowDown className="w-5 h-5 text-red-500" />;
      default: return <ChartLine className="w-5 h-5 text-yellow-500" />;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
          Executive Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overview Metrics */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
              <p className="text-2xl font-bold">${Math.round(metrics.overview.totalRevenue).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Jobs</p>
              <p className="text-2xl font-bold">{metrics.overview.totalJobs}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Active Users</p>
              <p className="text-2xl font-bold">{metrics.overview.activeUsers}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Completion Rate</p>
              <p className="text-2xl font-bold">{metrics.overview.completionRate.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="kpis">KPIs</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {metrics.kpis.slice(0, 3).map((kpi, index) => (
                <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{kpi.name}</h4>
                    {getTrendIcon(kpi.trend)}
                  </div>
                  <p className="text-3xl font-bold mb-1">
                    {kpi.name === 'Revenue' 
                      ? `$${Math.round(kpi.value).toLocaleString()}`
                      : kpi.name === 'Completion Rate'
                      ? `${kpi.value.toFixed(1)}%`
                      : Math.round(kpi.value)}
                  </p>
                  {kpi.change !== 0 && (
                    <p className={`text-sm ${kpi.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {kpi.change > 0 ? '+' : ''}{kpi.change.toFixed(1)}%
                    </p>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="kpis" className="space-y-4 mt-6">
            {metrics.kpis.map((kpi, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{kpi.name}</h4>
                  {getTrendIcon(kpi.trend)}
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-3xl font-bold">
                    {kpi.name === 'Revenue' 
                      ? `$${Math.round(kpi.value).toLocaleString()}`
                      : kpi.name === 'Completion Rate'
                      ? `${kpi.value.toFixed(1)}%`
                      : Math.round(kpi.value)}
                  </p>
                  {kpi.change !== 0 && (
                    <Badge variant={kpi.change > 0 ? 'default' : 'destructive'}>
                      {kpi.change > 0 ? '+' : ''}{kpi.change.toFixed(1)}%
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="trends" className="space-y-4 mt-6">
            {Object.entries(metrics.trends).map(([key, trend], index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <h4 className="font-semibold mb-3 capitalize">{key}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current</p>
                    <p className="text-xl font-bold">
                      {key === 'revenue' 
                        ? `$${Math.round(trend.current).toLocaleString()}`
                        : Math.round(trend.current)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Previous</p>
                    <p className="text-xl font-bold">
                      {key === 'revenue' 
                        ? `$${Math.round(trend.previous).toLocaleString()}`
                        : Math.round(trend.previous)}
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <p className={`text-sm font-semibold ${trend.change > 0 ? 'text-green-600' : trend.change < 0 ? 'text-red-600' : ''}`}>
                    {trend.change > 0 ? '+' : ''}{trend.change.toFixed(1)}% change
                  </p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {metrics.insights.map((insight, index) => (
              <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{insight}</p>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

