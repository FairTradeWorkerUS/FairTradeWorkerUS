import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Trophy,
  Target,
  TrendingUp,
  TrendingDown,
  ChartLine,
  Award,
  Sparkle,
  CheckCircle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface PerformanceBenchmarkingProps {
  userId: string;
  userRole?: 'homeowner' | 'contractor';
  benchmarkAgainst?: 'all' | 'top-performers' | 'similar';
}

interface Benchmark {
  metric: string;
  userValue: number;
  benchmarkValue: number;
  percentile: number;
  status: 'above' | 'at' | 'below';
  improvement: number;
}

interface PerformanceBenchmarks {
  overall: {
    score: number;
    percentile: number;
    ranking: string;
  };
  benchmarks: Benchmark[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export function PerformanceBenchmarking({
  userId,
  userRole = 'contractor',
  benchmarkAgainst = 'all'
}: PerformanceBenchmarkingProps) {
  const [benchmarks, setBenchmarks] = useState<PerformanceBenchmarks | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'strengths' | 'recommendations'>('overview');

  useEffect(() => {
    loadBenchmarks();
  }, [userId, userRole, benchmarkAgainst]);

  const loadBenchmarks = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      const user = allUsers.find(u => u.id === userId);
      if (!user) {
        setBenchmarks(null);
        return;
      }

      // Get user's jobs
      let userJobs: Job[] = [];
      if (userRole === 'contractor') {
        userJobs = allJobs.filter(j => j.contractorId === userId);
      } else {
        userJobs = allJobs.filter(j => j.homeownerId === userId);
      }

      const completedJobs = userJobs.filter(j => j.status === 'completed');

      // Get benchmark group
      let benchmarkUsers: User[] = [];
      if (benchmarkAgainst === 'top-performers') {
        // Top 20% of users
        benchmarkUsers = allUsers.filter(u => u.role === userRole).slice(0, Math.floor(allUsers.length * 0.2));
      } else if (benchmarkAgainst === 'similar') {
        // Users with similar job counts
        const userJobCount = userJobs.length;
        benchmarkUsers = allUsers.filter(u => {
          if (u.role !== userRole) return false;
          const uJobs = userRole === 'contractor'
            ? allJobs.filter(j => j.contractorId === u.id)
            : allJobs.filter(j => j.homeownerId === u.id);
          return Math.abs(uJobs.length - userJobCount) <= 5;
        });
      } else {
        benchmarkUsers = allUsers.filter(u => u.role === userRole);
      }

      // Calculate user metrics
      const userCompleted = completedJobs.length;
      const userCompletionRate = userJobs.length > 0 ? (userCompleted / userJobs.length) * 100 : 0;
      
      const userRatings = completedJobs
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const userAvgRating = userRatings.length > 0
        ? userRatings.reduce((sum, r) => sum + r, 0) / userRatings.length
        : 0;

      const userRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      const userAvgJobValue = completedJobs.length > 0 ? userRevenue / completedJobs.length : 0;

      // Calculate benchmark metrics
      const benchmarkMetrics: { [key: string]: number[] } = {
        completionRate: [],
        avgRating: [],
        avgJobValue: [],
        totalJobs: []
      };

      benchmarkUsers.forEach(benchmarkUser => {
        const bJobs = userRole === 'contractor'
          ? allJobs.filter(j => j.contractorId === benchmarkUser.id)
          : allJobs.filter(j => j.homeownerId === benchmarkUser.id);
        const bCompleted = bJobs.filter(j => j.status === 'completed');
        
        const bCompletionRate = bJobs.length > 0 ? (bCompleted.length / bJobs.length) * 100 : 0;
        benchmarkMetrics.completionRate.push(bCompletionRate);
        
        const bRatings = bCompleted
          .map(j => j.rating?.overallScore)
          .filter((r): r is number => r !== null && typeof r === 'number');
        const bAvgRating = bRatings.length > 0
          ? bRatings.reduce((sum, r) => sum + r, 0) / bRatings.length
          : 0;
        benchmarkMetrics.avgRating.push(bAvgRating);
        
        const bRevenue = bCompleted.reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
        const bAvgJobValue = bCompleted.length > 0 ? bRevenue / bCompleted.length : 0;
        benchmarkMetrics.avgJobValue.push(bAvgJobValue);
        benchmarkMetrics.totalJobs.push(bJobs.length);
      });

      const calculatePercentile = (userValue: number, values: number[]): number => {
        if (values.length === 0) return 50;
        const sorted = [...values].sort((a, b) => a - b);
        const below = sorted.filter(v => v < userValue).length;
        return (below / sorted.length) * 100;
      };

      const calculateAverage = (values: number[]): number => {
        return values.length > 0
          ? values.reduce((sum, v) => sum + v, 0) / values.length
          : 0;
      };

      // Create benchmarks
      const benchmarkList: Benchmark[] = [];

      // Completion Rate
      const completionPercentile = calculatePercentile(userCompletionRate, benchmarkMetrics.completionRate);
      const avgCompletionRate = calculateAverage(benchmarkMetrics.completionRate);
      benchmarkList.push({
        metric: 'Completion Rate',
        userValue: userCompletionRate,
        benchmarkValue: avgCompletionRate,
        percentile: completionPercentile,
        status: userCompletionRate >= avgCompletionRate * 0.95 ? 'at' : userCompletionRate > avgCompletionRate ? 'above' : 'below',
        improvement: avgCompletionRate - userCompletionRate
      });

      // Average Rating
      const ratingPercentile = calculatePercentile(userAvgRating, benchmarkMetrics.avgRating);
      const avgRating = calculateAverage(benchmarkMetrics.avgRating);
      benchmarkList.push({
        metric: 'Average Rating',
        userValue: userAvgRating,
        benchmarkValue: avgRating,
        percentile: ratingPercentile,
        status: userAvgRating >= avgRating * 0.95 ? 'at' : userAvgRating > avgRating ? 'above' : 'below',
        improvement: avgRating - userAvgRating
      });

      // Average Job Value
      const valuePercentile = calculatePercentile(userAvgJobValue, benchmarkMetrics.avgJobValue);
      const avgJobValue = calculateAverage(benchmarkMetrics.avgJobValue);
      benchmarkList.push({
        metric: 'Average Job Value',
        userValue: userAvgJobValue,
        benchmarkValue: avgJobValue,
        percentile: valuePercentile,
        status: userAvgJobValue >= avgJobValue * 0.95 ? 'at' : userAvgJobValue > avgJobValue ? 'above' : 'below',
        improvement: avgJobValue - userAvgJobValue
      });

      // Total Jobs
      const jobsPercentile = calculatePercentile(userJobs.length, benchmarkMetrics.totalJobs);
      const avgJobs = calculateAverage(benchmarkMetrics.totalJobs);
      benchmarkList.push({
        metric: 'Total Jobs',
        userValue: userJobs.length,
        benchmarkValue: avgJobs,
        percentile: jobsPercentile,
        status: userJobs.length >= avgJobs * 0.95 ? 'at' : userJobs.length > avgJobs ? 'above' : 'below',
        improvement: avgJobs - userJobs.length
      });

      // Calculate overall score
      const avgPercentile = benchmarkList.reduce((sum, b) => sum + b.percentile, 0) / benchmarkList.length;
      const overallScore = avgPercentile;

      // Determine ranking
      let ranking = 'Average';
      if (overallScore >= 90) ranking = 'Top Performer';
      else if (overallScore >= 75) ranking = 'Above Average';
      else if (overallScore >= 50) ranking = 'Average';
      else if (overallScore >= 25) ranking = 'Below Average';
      else ranking = 'Needs Improvement';

      // Identify strengths and weaknesses
      const strengths = benchmarkList
        .filter(b => b.status === 'above')
        .map(b => `${b.metric} (${b.percentile.toFixed(0)}th percentile)`);
      
      const weaknesses = benchmarkList
        .filter(b => b.status === 'below')
        .map(b => `${b.metric} (${b.percentile.toFixed(0)}th percentile)`);

      // Generate recommendations
      const recommendations: string[] = [];

      benchmarkList.forEach(benchmark => {
        if (benchmark.status === 'below' && benchmark.improvement > 0) {
          if (benchmark.metric === 'Completion Rate') {
            recommendations.push(`Improve completion rate by ${benchmark.improvement.toFixed(1)}% to reach benchmark`);
          } else if (benchmark.metric === 'Average Rating') {
            recommendations.push(`Focus on quality to improve average rating by ${benchmark.improvement.toFixed(1)} points`);
          } else if (benchmark.metric === 'Average Job Value') {
            recommendations.push(`Target higher-value jobs to increase average by $${Math.round(benchmark.improvement).toLocaleString()}`);
          } else if (benchmark.metric === 'Total Jobs') {
            recommendations.push(`Increase activity to reach benchmark of ${Math.round(benchmark.benchmarkValue)} jobs`);
          }
        }
      });

      if (recommendations.length === 0) {
        recommendations.push('Performance is at or above benchmarks - maintain current standards');
        recommendations.push('Continue focusing on quality and consistency');
      }

      setBenchmarks({
        overall: {
          score: overallScore,
          percentile: avgPercentile,
          ranking
        },
        benchmarks: benchmarkList,
        strengths,
        weaknesses,
        recommendations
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
          <Trophy className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No benchmark data available</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'above': return 'text-green-600 bg-green-500/10 border-green-500/20';
      case 'below': return 'text-red-600 bg-red-500/10 border-red-500/20';
      default: return 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'above': return <Badge className="bg-green-500">Above</Badge>;
      case 'below': return <Badge className="bg-red-500">Below</Badge>;
      default: return <Badge variant="secondary">At Benchmark</Badge>;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" weight="duotone" />
          Performance Benchmarking
          <Badge variant={benchmarks.overall.percentile >= 75 ? 'default' : benchmarks.overall.percentile >= 50 ? 'secondary' : 'destructive'}>
            {benchmarks.overall.percentile.toFixed(0)}th percentile
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Score */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Overall Score</p>
              <p className="text-3xl font-bold">{benchmarks.overall.score.toFixed(0)}</p>
              <Progress value={benchmarks.overall.score} className="h-2 mt-2" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Percentile</p>
              <p className="text-3xl font-bold">{benchmarks.overall.percentile.toFixed(0)}th</p>
              <p className="text-xs text-muted-foreground mt-1">of {benchmarkAgainst === 'all' ? 'all' : benchmarkAgainst === 'top-performers' ? 'top performers' : 'similar'} users</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Ranking</p>
              <p className="text-2xl font-bold">{benchmarks.overall.ranking}</p>
              <Award className="w-6 h-6 text-yellow-500 mt-2" />
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="strengths">Strengths</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Top Metrics */}
            {benchmarks.benchmarks
              .sort((a, b) => b.percentile - a.percentile)
              .slice(0, 2)
              .map((benchmark, index) => (
                <div key={index} className={`p-4 rounded-lg border-2 ${getStatusColor(benchmark.status)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{benchmark.metric}</h4>
                    {getStatusBadge(benchmark.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Your Value</p>
                      <p className="text-xl font-bold">
                        {benchmark.metric.includes('Value')
                          ? `$${Math.round(benchmark.userValue).toLocaleString()}`
                          : benchmark.metric.includes('Rate') || benchmark.metric.includes('Rating')
                          ? `${benchmark.userValue.toFixed(1)}${benchmark.metric.includes('Rate') ? '%' : ''}`
                          : Math.round(benchmark.userValue)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Benchmark</p>
                      <p className="text-xl font-bold">
                        {benchmark.metric.includes('Value')
                          ? `$${Math.round(benchmark.benchmarkValue).toLocaleString()}`
                          : benchmark.metric.includes('Rate') || benchmark.metric.includes('Rating')
                          ? `${benchmark.benchmarkValue.toFixed(1)}${benchmark.metric.includes('Rate') ? '%' : ''}`
                          : Math.round(benchmark.benchmarkValue)}
                      </p>
                    </div>
                  </div>
                  <Progress value={benchmark.percentile} className="h-2 mt-2" />
                </div>
              ))}
          </TabsContent>

          <TabsContent value="metrics" className="space-y-4 mt-6">
            {benchmarks.benchmarks.map((benchmark, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${getStatusColor(benchmark.status)}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{benchmark.metric}</h4>
                    <p className="text-xs text-muted-foreground">{benchmark.percentile.toFixed(0)}th percentile</p>
                  </div>
                  {getStatusBadge(benchmark.status)}
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Your Value</p>
                    <p className="text-xl font-bold">
                      {benchmark.metric.includes('Value')
                        ? `$${Math.round(benchmark.userValue).toLocaleString()}`
                        : benchmark.metric.includes('Rate') || benchmark.metric.includes('Rating')
                        ? `${benchmark.userValue.toFixed(1)}${benchmark.metric.includes('Rate') ? '%' : ''}`
                        : Math.round(benchmark.userValue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Benchmark</p>
                    <p className="text-xl font-bold">
                      {benchmark.metric.includes('Value')
                        ? `$${Math.round(benchmark.benchmarkValue).toLocaleString()}`
                        : benchmark.metric.includes('Rate') || benchmark.metric.includes('Rating')
                        ? `${benchmark.benchmarkValue.toFixed(1)}${benchmark.metric.includes('Rate') ? '%' : ''}`
                        : Math.round(benchmark.benchmarkValue)}
                    </p>
                  </div>
                </div>
                
                {benchmark.improvement > 0 && (
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground">
                      Need to improve by{' '}
                      {benchmark.metric.includes('Value')
                        ? `$${Math.round(benchmark.improvement).toLocaleString()}`
                        : benchmark.metric.includes('Rate') || benchmark.metric.includes('Rating')
                        ? `${benchmark.improvement.toFixed(1)}${benchmark.metric.includes('Rate') ? '%' : ' points'}`
                        : `${Math.round(benchmark.improvement)}`}
                    </p>
                  </div>
                )}
                
                <Progress value={benchmark.percentile} className="h-2 mt-3" />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="strengths" className="space-y-4 mt-6">
            {benchmarks.strengths.length > 0 ? (
              <div className="space-y-2">
                {benchmarks.strengths.map((strength, index) => (
                  <div key={index} className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{strength}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No strengths identified</p>
              </div>
            )}
            
            {benchmarks.weaknesses.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold mb-3">Areas for Improvement</h4>
                <div className="space-y-2">
                  {benchmarks.weaknesses.map((weakness, index) => (
                    <div key={index} className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3">
                      <TrendingDown className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm">{weakness}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4 mt-6">
            {benchmarks.recommendations.length > 0 ? (
              <div className="space-y-2">
                {benchmarks.recommendations.map((rec, index) => (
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
