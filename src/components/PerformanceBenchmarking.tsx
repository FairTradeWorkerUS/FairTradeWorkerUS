import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartBar,
  Target,
  TrendUp,
  TrendDown,
  Star,
  Clock,
  CheckCircle,
  Users,
  Trophy,
  Warning,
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

interface PerformanceBenchmarkingProps {
  userId: string;
  userRole: 'contractor' | 'homeowner';
  benchmarkAgainst?: 'market' | 'similar' | 'top_performers';
}

interface Benchmark {
  metric: string;
  yourValue: number;
  benchmarkValue: number;
  difference: number;
  differencePercent: number;
  status: 'above' | 'below' | 'average';
  icon: any;
}

interface BenchmarkingResults {
  overall: {
    score: number;
    percentile: number;
    rank: string;
  };
  metrics: Benchmark[];
  recommendations: string[];
  strengths: string[];
  improvements: string[];
}

export function PerformanceBenchmarking({ 
  userId, 
  userRole,
  benchmarkAgainst = 'market'
}: PerformanceBenchmarkingProps) {
  const [benchmarks, setBenchmarks] = useState<BenchmarkingResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'recommendations'>('overview');

  useEffect(() => {
    loadBenchmarks();
  }, [userId, userRole, benchmarkAgainst]);

  const loadBenchmarks = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      const user = allUsers.find(u => u.id === userId);
      if (!user) return;

      let userJobs: Job[] = [];
      if (userRole === 'contractor') {
        userJobs = allJobs.filter(j => j.contractorId === userId);
      } else {
        userJobs = allJobs.filter(j => j.homeownerId === userId);
      }

      const completedJobs = userJobs.filter(j => j.status === 'completed');
      
      // Calculate user metrics
      const userRatings = completedJobs
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const userAvgRating = userRatings.length > 0
        ? userRatings.reduce((sum, r) => sum + r, 0) / userRatings.length
        : 0;

      const userCompletionRate = userJobs.length > 0
        ? (completedJobs.length / userJobs.length) * 100
        : 0;

      const userRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      const userAvgJobValue = completedJobs.length > 0
        ? userRevenue / completedJobs.length
        : 0;

      // Calculate market benchmarks
      let benchmarkJobs = allJobs;
      if (benchmarkAgainst === 'similar') {
        // Filter by similar contractors/homeowners
        benchmarkJobs = allJobs.filter(j => {
          const cost = j.estimatedCost;
          const value = cost ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost) : 0;
          return value >= userAvgJobValue * 0.5 && value <= userAvgJobValue * 1.5;
        });
      } else if (benchmarkAgainst === 'top_performers') {
        // Filter by top performers (top 20% by rating)
        const topContractors = allUsers
          .filter(u => {
            const jobs = allJobs.filter(j => j.contractorId === u.id && j.status === 'completed');
            if (jobs.length === 0) return false;
            const ratings = jobs.map(j => j.rating?.overallScore).filter((r): r is number => r !== null && typeof r === 'number');
            if (ratings.length === 0) return false;
            const avgRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
            return avgRating >= 4.5;
          })
          .map(u => u.id);
        benchmarkJobs = allJobs.filter(j => topContractors.includes(j.contractorId || ''));
      }

      const benchmarkCompleted = benchmarkJobs.filter(j => j.status === 'completed');
      
      const benchmarkRatings = benchmarkCompleted
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const benchmarkAvgRating = benchmarkRatings.length > 0
        ? benchmarkRatings.reduce((sum, r) => sum + r, 0) / benchmarkRatings.length
        : 0;

      const benchmarkCompletionRate = benchmarkJobs.length > 0
        ? (benchmarkCompleted.length / benchmarkJobs.length) * 100
        : 0;

      const benchmarkRevenue = benchmarkCompleted.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      const benchmarkAvgJobValue = benchmarkCompleted.length > 0
        ? benchmarkRevenue / benchmarkCompleted.length
        : 0;

      // Calculate response time (simplified)
      const userResponseTime = 2.5; // Placeholder
      const benchmarkResponseTime = 3.0; // Placeholder

      // Build benchmark metrics
      const metrics: Benchmark[] = [
        {
          metric: 'Average Rating',
          yourValue: userAvgRating,
          benchmarkValue: benchmarkAvgRating,
          difference: userAvgRating - benchmarkAvgRating,
          differencePercent: benchmarkAvgRating > 0 ? ((userAvgRating - benchmarkAvgRating) / benchmarkAvgRating) * 100 : 0,
          status: userAvgRating > benchmarkAvgRating ? 'above' : userAvgRating < benchmarkAvgRating ? 'below' : 'average',
          icon: Star
        },
        {
          metric: 'Completion Rate',
          yourValue: userCompletionRate,
          benchmarkValue: benchmarkCompletionRate,
          difference: userCompletionRate - benchmarkCompletionRate,
          differencePercent: benchmarkCompletionRate > 0 ? ((userCompletionRate - benchmarkCompletionRate) / benchmarkCompletionRate) * 100 : 0,
          status: userCompletionRate > benchmarkCompletionRate ? 'above' : userCompletionRate < benchmarkCompletionRate ? 'below' : 'average',
          icon: CheckCircle
        },
        {
          metric: 'Avg Job Value',
          yourValue: userAvgJobValue,
          benchmarkValue: benchmarkAvgJobValue,
          difference: userAvgJobValue - benchmarkAvgJobValue,
          differencePercent: benchmarkAvgJobValue > 0 ? ((userAvgJobValue - benchmarkAvgJobValue) / benchmarkAvgJobValue) * 100 : 0,
          status: userAvgJobValue > benchmarkAvgJobValue ? 'above' : userAvgJobValue < benchmarkAvgJobValue ? 'below' : 'average',
          icon: ChartBar
        },
        {
          metric: 'Response Time',
          yourValue: userResponseTime,
          benchmarkValue: benchmarkResponseTime,
          difference: userResponseTime - benchmarkResponseTime,
          differencePercent: benchmarkResponseTime > 0 ? ((userResponseTime - benchmarkResponseTime) / benchmarkResponseTime) * 100 : 0,
          status: userResponseTime < benchmarkResponseTime ? 'above' : userResponseTime > benchmarkResponseTime ? 'below' : 'average',
          icon: Clock
        }
      ];

      // Calculate overall score
      const aboveCount = metrics.filter(m => m.status === 'above').length;
      const totalMetrics = metrics.length;
      const score = (aboveCount / totalMetrics) * 100;
      const percentile = Math.round(50 + (score - 50) * 0.6);
      
      let rank = 'Average';
      if (percentile >= 90) rank = 'Top 10%';
      else if (percentile >= 75) rank = 'Top 25%';
      else if (percentile >= 50) rank = 'Above Average';
      else if (percentile >= 25) rank = 'Below Average';
      else rank = 'Needs Improvement';

      // Generate recommendations
      const recommendations: string[] = [];
      const strengths: string[] = [];
      const improvements: string[] = [];

      metrics.forEach(metric => {
        if (metric.status === 'above') {
          strengths.push(`${metric.metric} is ${Math.abs(metric.differencePercent).toFixed(1)}% above benchmark`);
        } else if (metric.status === 'below') {
          improvements.push(`${metric.metric} is ${Math.abs(metric.differencePercent).toFixed(1)}% below benchmark`);
          recommendations.push(`Focus on improving ${metric.metric.toLowerCase()}`);
        }
      });

      if (recommendations.length === 0) {
        recommendations.push('Performance is meeting or exceeding benchmarks');
        recommendations.push('Continue maintaining high standards');
      }

      setBenchmarks({
        overall: {
          score,
          percentile,
          rank
        },
        metrics,
        recommendations,
        strengths,
        improvements
      });
    } catch (error) {
      console.error('Failed to load benchmarks:', error);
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

  if (!benchmarks) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartBar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No benchmark data available</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'above': return 'text-green-500';
      case 'below': return 'text-red-500';
      default: return 'text-yellow-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'above': return <Badge className="bg-green-500">Above</Badge>;
      case 'below': return <Badge className="bg-red-500">Below</Badge>;
      default: return <Badge variant="secondary">Average</Badge>;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Performance Benchmarking
          <Badge variant="secondary">{benchmarks.overall.rank}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Score */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Performance Score</p>
              <p className="text-4xl font-bold">{Math.round(benchmarks.overall.score)}</p>
              <Progress value={benchmarks.overall.score} className="h-2 mt-2" />
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Percentile</p>
              <p className="text-4xl font-bold">{benchmarks.overall.percentile}</p>
              <p className="text-xs text-muted-foreground mt-1">th percentile</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Rank</p>
              <p className="text-2xl font-bold">{benchmarks.overall.rank}</p>
              <p className="text-xs text-muted-foreground mt-1">vs {benchmarkAgainst.replace('_', ' ')}</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Strengths */}
            {benchmarks.strengths.length > 0 && (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-green-600" />
                  Strengths
                </h4>
                <ul className="space-y-1">
                  {benchmarks.strengths.map((strength, index) => (
                    <li key={index} className="text-sm text-green-600 dark:text-green-500 flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Improvements */}
            {benchmarks.improvements.length > 0 && (
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Warning className="w-4 h-4 text-yellow-600" />
                  Areas for Improvement
                </h4>
                <ul className="space-y-1">
                  {benchmarks.improvements.map((improvement, index) => (
                    <li key={index} className="text-sm text-yellow-600 dark:text-yellow-500">
                      • {improvement}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="metrics" className="space-y-4 mt-6">
            {benchmarks.metrics.map((metric, index) => {
              const Icon = metric.icon;
              const isPositive = metric.metric === 'Response Time' 
                ? metric.difference < 0 
                : metric.difference > 0;
              
              return (
                <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5 text-primary" />
                      <h4 className="font-semibold">{metric.metric}</h4>
                    </div>
                    {getStatusBadge(metric.status)}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Your Performance</p>
                      <p className="text-xl font-bold">
                        {metric.metric === 'Avg Job Value' 
                          ? `$${Math.round(metric.yourValue).toLocaleString()}`
                          : metric.metric === 'Response Time'
                          ? `${metric.yourValue.toFixed(1)}h`
                          : metric.metric === 'Average Rating'
                          ? metric.yourValue.toFixed(1)
                          : `${metric.yourValue.toFixed(1)}%`
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Benchmark</p>
                      <p className="text-xl font-bold">
                        {metric.metric === 'Avg Job Value'
                          ? `$${Math.round(metric.benchmarkValue).toLocaleString()}`
                          : metric.metric === 'Response Time'
                          ? `${metric.benchmarkValue.toFixed(1)}h`
                          : metric.metric === 'Average Rating'
                          ? metric.benchmarkValue.toFixed(1)
                          : `${metric.benchmarkValue.toFixed(1)}%`
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {isPositive ? (
                      <ArrowUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <ArrowDown className="w-4 h-4 text-red-500" />
                    )}
                    <span className={`text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                      {isPositive ? '+' : ''}{Math.abs(metric.differencePercent).toFixed(1)}% vs benchmark
                    </span>
                  </div>
                </div>
              );
            })}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4 mt-6">
            {benchmarks.recommendations.map((rec, index) => (
              <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm">{rec}</p>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

