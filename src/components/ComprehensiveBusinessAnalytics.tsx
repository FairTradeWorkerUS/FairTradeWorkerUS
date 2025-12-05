import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import {
  ChartBar,
  ChartLine,
  TrendUp,
  TrendDown,
  CurrencyDollar,
  Users,
  Briefcase,
  Clock,
  Target,
  Star,
  Calendar,
  PieChart,
  BarChart,
  Sparkle,
  Warning,
  CheckCircle,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ComprehensiveBusinessAnalyticsProps {
  userId?: string;
  userRole?: 'homeowner' | 'contractor' | 'operator' | 'admin';
  timeRange?: '7d' | '30d' | '90d' | '1y' | 'all';
}

interface BusinessMetrics {
  revenue: {
    total: number;
    trend: number;
    monthly: Array<{ month: string; value: number }>;
    byService: Array<{ service: string; value: number }>;
  };
  jobs: {
    total: number;
    completed: number;
    active: number;
    pending: number;
    completionRate: number;
    averageValue: number;
    trend: number;
  };
  performance: {
    averageRating: number;
    responseTime: number;
    onTimeCompletion: number;
    customerSatisfaction: number;
  };
  growth: {
    jobGrowth: number;
    revenueGrowth: number;
    customerGrowth: number;
    marketShare: number;
  };
  insights: string[];
}

export function ComprehensiveBusinessAnalytics({ 
  userId, 
  userRole = 'contractor',
  timeRange = '30d'
}: ComprehensiveBusinessAnalyticsProps) {
  const [metrics, setMetrics] = useState<BusinessMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'performance' | 'growth' | 'insights'>('overview');
  const [viewMode, setViewMode] = useState<'summary' | 'detailed'>('summary');

  useEffect(() => {
    loadBusinessData();
  }, [userId, userRole, timeRange]);

  const loadBusinessData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      // Filter jobs based on user and role
      let userJobs: Job[] = [];
      if (userId) {
        if (userRole === 'homeowner') {
          userJobs = allJobs.filter(j => j.homeownerId === userId);
        } else if (userRole === 'contractor') {
          userJobs = allJobs.filter(j => j.contractorId === userId);
        } else if (userRole === 'operator') {
          // Operator jobs would be territory-based
          userJobs = allJobs; // Simplified for now
        }
      } else {
        userJobs = allJobs;
      }

      // Calculate time range filter
      const now = new Date();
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

      const filteredJobs = userJobs.filter(timeFilter);

      // Calculate revenue metrics
      const completedJobs = filteredJobs.filter(j => j.status === 'completed');
      const revenueJobs = userRole === 'contractor' ? completedJobs : completedJobs;
      
      const totalRevenue = revenueJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      // Calculate revenue by service
      const revenueByService: Record<string, number> = {};
      revenueJobs.forEach(job => {
        const service = job.serviceCategory || job.categoryId || 'Other';
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        const numValue = typeof value === 'number' ? value : 0;
        revenueByService[service] = (revenueByService[service] || 0) + numValue;
      });

      // Calculate job metrics
      const totalJobs = filteredJobs.length;
      const completedCount = completedJobs.length;
      const activeCount = filteredJobs.filter(j => j.status === 'in_progress').length;
      const pendingCount = filteredJobs.filter(j => j.status === 'posted' || j.status === 'bidding').length;
      const completionRate = totalJobs > 0 ? (completedCount / totalJobs) * 100 : 0;
      
      const jobValues = filteredJobs
        .map(j => {
          const cost = j.estimatedCost;
          if (!cost) return null;
          return typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        })
        .filter((v): v is number => v !== null && typeof v === 'number' && v > 0);
      const averageJobValue = jobValues.length > 0
        ? jobValues.reduce((sum, v) => sum + v, 0) / jobValues.length
        : 0;

      // Calculate growth rates (compare first half vs second half)
      const sortedByDate = [...filteredJobs].sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const midpoint = Math.floor(sortedByDate.length / 2);
      const firstHalf = sortedByDate.slice(0, midpoint);
      const secondHalf = sortedByDate.slice(midpoint);
      const jobGrowth = firstHalf.length > 0
        ? ((secondHalf.length - firstHalf.length) / firstHalf.length) * 100
        : 0;

      const firstHalfRevenue = firstHalf.reduce((sum, job) => {
        const cost = job.estimatedCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      
      const secondHalfRevenue = secondHalf.reduce((sum, job) => {
        const cost = job.estimatedCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      
      const revenueGrowth = firstHalfRevenue > 0
        ? ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100
        : 0;

      // Performance metrics
      const ratings = completedJobs
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const averageRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;

      // Generate insights
      const insights: string[] = [];
      
      if (jobGrowth > 20) {
        insights.push(`Strong job growth: ${jobGrowth.toFixed(1)}% increase in this period`);
      }
      
      if (revenueGrowth > 15) {
        insights.push(`Excellent revenue growth: ${revenueGrowth.toFixed(1)}% increase`);
      }
      
      if (completionRate > 90) {
        insights.push(`Outstanding completion rate: ${completionRate.toFixed(1)}%`);
      }
      
      if (averageRating >= 4.5) {
        insights.push(`Exceptional ratings: ${averageRating.toFixed(1)}/5.0 average`);
      }
      
      if (totalRevenue > 100000) {
        insights.push(`Major milestone: Over $${Math.round(totalRevenue / 1000)}k in revenue`);
      }

      // Monthly revenue breakdown
      const monthlyRevenue: Record<string, number> = {};
      revenueJobs.forEach(job => {
        const date = new Date(job.completedAt || job.createdAt);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        const numValue = typeof value === 'number' ? value : 0;
        monthlyRevenue[monthKey] = (monthlyRevenue[monthKey] || 0) + numValue;
      });

      setMetrics({
        revenue: {
          total: totalRevenue,
          trend: revenueGrowth,
          monthly: Object.entries(monthlyRevenue)
            .map(([month, value]) => ({ month, value }))
            .sort((a, b) => a.month.localeCompare(b.month))
            .slice(-12),
          byService: Object.entries(revenueByService)
            .map(([service, value]) => ({ service, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10)
        },
        jobs: {
          total: totalJobs,
          completed: completedCount,
          active: activeCount,
          pending: pendingCount,
          completionRate,
          averageValue: averageJobValue,
          trend: jobGrowth
        },
        performance: {
          averageRating,
          responseTime: 2.5, // Placeholder
          onTimeCompletion: 95, // Placeholder
          customerSatisfaction: averageRating * 20 // Convert to percentage
        },
        growth: {
          jobGrowth,
          revenueGrowth,
          customerGrowth: 0, // Placeholder
          marketShare: 0 // Placeholder
        },
        insights
      });
    } catch (error) {
      console.error('Failed to load business data:', error);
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
          <ChartBar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No business data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
            Comprehensive Business Analytics
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="summary">Summary</SelectItem>
                <SelectItem value="detailed">Detailed</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="secondary">
              {timeRange === '7d' ? '7D' : timeRange === '30d' ? '30D' : timeRange === '90d' ? '90D' : timeRange === '1y' ? '1Y' : 'All'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="growth">Growth</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <CurrencyDollar className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-muted-foreground">Total Revenue</span>
                </div>
                <p className="text-2xl font-bold">${Math.round(metrics.revenue.total).toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  {metrics.revenue.trend >= 0 ? (
                    <ArrowUp className="w-3 h-3 text-green-500" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-red-500" />
                  )}
                  <span className={`text-xs ${metrics.revenue.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {metrics.revenue.trend >= 0 ? '+' : ''}{metrics.revenue.trend.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Briefcase className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-muted-foreground">Total Jobs</span>
                </div>
                <p className="text-2xl font-bold">{metrics.jobs.total}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {metrics.jobs.completed} completed
                </p>
              </div>
              
              <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Star className="w-4 h-4 text-purple-500" />
                  <span className="text-xs text-muted-foreground">Avg Rating</span>
                </div>
                <p className="text-2xl font-bold">{metrics.performance.averageRating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground mt-1">out of 5.0</p>
              </div>
              
              <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-orange-500" />
                  <span className="text-xs text-muted-foreground">Completion</span>
                </div>
                <p className="text-2xl font-bold">{metrics.jobs.completionRate.toFixed(0)}%</p>
                <Progress value={metrics.jobs.completionRate} className="h-1 mt-1" />
              </div>
            </div>

            {/* Revenue by Service */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Revenue by Service</h4>
              <div className="space-y-2">
                {metrics.revenue.byService.slice(0, 5).map((item, index) => (
                  <div key={index} className="p-3 rounded-lg bg-background/50 border border-border/50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm">{item.service}</span>
                      <span className="font-bold">${Math.round(item.value).toLocaleString()}</span>
                    </div>
                    <Progress 
                      value={(item.value / metrics.revenue.total) * 100} 
                      className="h-1.5" 
                    />
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                <p className="text-3xl font-bold">${Math.round(metrics.revenue.total).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Growth Rate</p>
                <p className={`text-3xl font-bold ${metrics.revenue.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {metrics.revenue.trend >= 0 ? '+' : ''}{metrics.revenue.trend.toFixed(1)}%
                </p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Avg Job Value</p>
                <p className="text-3xl font-bold">${Math.round(metrics.jobs.averageValue).toLocaleString()}</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6 mt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <p className="text-2xl font-bold">{metrics.performance.averageRating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Average Rating</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <p className="text-2xl font-bold">{metrics.performance.responseTime.toFixed(1)}h</p>
                <p className="text-xs text-muted-foreground">Response Time</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">{metrics.performance.onTimeCompletion}%</p>
                <p className="text-xs text-muted-foreground">On Time</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">{Math.round(metrics.performance.customerSatisfaction)}%</p>
                <p className="text-xs text-muted-foreground">Satisfaction</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="growth" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Job Growth</span>
                  {metrics.growth.jobGrowth >= 0 ? (
                    <TrendUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <p className={`text-3xl font-bold ${metrics.growth.jobGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {metrics.growth.jobGrowth >= 0 ? '+' : ''}{metrics.growth.jobGrowth.toFixed(1)}%
                </p>
              </div>
              
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Revenue Growth</span>
                  {metrics.growth.revenueGrowth >= 0 ? (
                    <TrendUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <p className={`text-3xl font-bold ${metrics.growth.revenueGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {metrics.growth.revenueGrowth >= 0 ? '+' : ''}{metrics.growth.revenueGrowth.toFixed(1)}%
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {metrics.insights.length > 0 ? (
              <div className="space-y-2">
                {metrics.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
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

