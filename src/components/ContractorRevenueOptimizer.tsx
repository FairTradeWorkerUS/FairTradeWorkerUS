import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  TrendUp,
  CurrencyDollar,
  Target,
  Sparkle,
  ChartLine,
  Lightbulb,
  ArrowUp,
  ArrowDown,
  CheckCircle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface ContractorRevenueOptimizerProps {
  contractorId: string;
}

interface Optimization {
  area: string;
  current: number;
  optimized: number;
  improvement: number;
  impact: 'high' | 'medium' | 'low';
  action: string;
  reasoning: string;
}

interface RevenueOptimization {
  current: {
    monthlyRevenue: number;
    averageJobValue: number;
    jobsPerMonth: number;
    winRate: number;
  };
  optimized: {
    monthlyRevenue: number;
    averageJobValue: number;
    jobsPerMonth: number;
    winRate: number;
  };
  optimizations: Optimization[];
  recommendations: string[];
  potentialIncrease: number;
}

export function ContractorRevenueOptimizer({
  contractorId
}: ContractorRevenueOptimizerProps) {
  const [optimization, setOptimization] = useState<RevenueOptimization | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'optimizations' | 'recommendations'>('overview');

  useEffect(() => {
    loadOptimization();
  }, [contractorId]);

  const loadOptimization = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Get contractor's jobs
      const contractorJobs = allJobs.filter(j => j.contractorId === contractorId);
      const completedJobs = contractorJobs.filter(j => j.status === 'completed');
      const pendingJobs = contractorJobs.filter(j => j.status === 'bidding' || j.status === 'in_progress' || j.status === 'assigned');
      
      // Calculate current metrics
      const now = new Date();
      const last30Days = completedJobs.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      });

      const totalRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      const monthlyRevenue = last30Days.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      const averageJobValue = completedJobs.length > 0 ? totalRevenue / completedJobs.length : 0;
      const jobsPerMonth = last30Days.length;
      
      // Calculate win rate (jobs won / jobs bid on)
      const allPendingJobs = allJobs.filter(j => j.status === 'bidding' || j.status === 'posted');
      const jobsWithBids = allPendingJobs.filter(j => (j.bids || []).some(b => b.contractorId === contractorId));
      const jobsWon = contractorJobs.filter(j => j.status === 'completed' || j.status === 'in_progress');
      const winRate = jobsWithBids.length > 0 ? (jobsWon.length / jobsWithBids.length) * 100 : 0;

      // Generate optimizations
      const optimizations: Optimization[] = [];

      // Average job value optimization
      const marketAvg = allJobs
        .filter(j => j.status === 'completed')
        .reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0) / Math.max(1, allJobs.filter(j => j.status === 'completed').length);

      if (averageJobValue < marketAvg * 0.8) {
        const optimized = marketAvg * 0.9;
        optimizations.push({
          area: 'Average Job Value',
          current: averageJobValue,
          optimized,
          improvement: optimized - averageJobValue,
          impact: 'high',
          action: 'Focus on higher-value jobs and improve pricing strategy',
          reasoning: `Your average job value is ${Math.round(((marketAvg - averageJobValue) / marketAvg) * 100)}% below market average`
        });
      }

      // Jobs per month optimization
      const targetJobsPerMonth = 8;
      if (jobsPerMonth < targetJobsPerMonth) {
        optimizations.push({
          area: 'Jobs Per Month',
          current: jobsPerMonth,
          optimized: targetJobsPerMonth,
          improvement: targetJobsPerMonth - jobsPerMonth,
          impact: 'high',
          action: 'Increase bidding activity and improve job matching',
          reasoning: `You're completing ${jobsPerMonth} jobs/month, target is ${targetJobsPerMonth}`
        });
      }

      // Win rate optimization
      const targetWinRate = 40;
      if (winRate < targetWinRate) {
        optimizations.push({
          area: 'Win Rate',
          current: winRate,
          optimized: targetWinRate,
          improvement: targetWinRate - winRate,
          impact: 'medium',
          action: 'Improve bid quality, response time, and competitive positioning',
          reasoning: `Your win rate is ${winRate.toFixed(1)}%, industry average is ${targetWinRate}%`
        });
      }

      // Calculate optimized metrics
      const avgJobValueOpt = optimizations.find(o => o.area === 'Average Job Value')?.optimized || averageJobValue;
      const jobsPerMonthOpt = optimizations.find(o => o.area === 'Jobs Per Month')?.optimized || jobsPerMonth;
      const winRateOpt = optimizations.find(o => o.area === 'Win Rate')?.optimized || winRate;

      const optimizedMonthlyRevenue = avgJobValueOpt * jobsPerMonthOpt;
      const potentialIncrease = optimizedMonthlyRevenue - monthlyRevenue;

      // Generate recommendations
      const recommendations: string[] = [];

      if (averageJobValue < marketAvg * 0.8) {
        recommendations.push('Focus on higher-value projects to increase average job value');
        recommendations.push('Improve pricing strategy based on market rates');
      }

      if (jobsPerMonth < targetJobsPerMonth) {
        recommendations.push('Increase bidding frequency on well-matched jobs');
        recommendations.push('Use job recommendation engine to find best opportunities');
      }

      if (winRate < targetWinRate) {
        recommendations.push('Improve bid quality with detailed proposals');
        recommendations.push('Respond faster to new job postings');
        recommendations.push('Build stronger profile with portfolio and reviews');
      }

      if (optimizations.length === 0) {
        recommendations.push('Revenue performance is strong - maintain current strategy');
        recommendations.push('Continue monitoring metrics for optimization opportunities');
      }

      setOptimization({
        current: {
          monthlyRevenue,
          averageJobValue,
          jobsPerMonth,
          winRate
        },
        optimized: {
          monthlyRevenue: optimizedMonthlyRevenue,
          averageJobValue: avgJobValueOpt,
          jobsPerMonth: jobsPerMonthOpt,
          winRate: winRateOpt
        },
        optimizations,
        recommendations,
        potentialIncrease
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
          <TrendUp className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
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
          <TrendUp className="w-5 h-5 text-primary" weight="duotone" />
          Revenue Optimizer
          <Badge variant={optimization.potentialIncrease > 0 ? 'default' : 'secondary'}>
            +${Math.round(optimization.potentialIncrease).toLocaleString()}/mo potential
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Current vs Optimized */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Revenue Projection</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Current Monthly Revenue</p>
              <p className="text-3xl font-bold">${Math.round(optimization.current.monthlyRevenue).toLocaleString()}</p>
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span>Avg Job Value:</span>
                  <span>${Math.round(optimization.current.averageJobValue).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Jobs/Month:</span>
                  <span>{optimization.current.jobsPerMonth.toFixed(1)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Win Rate:</span>
                  <span>{optimization.current.winRate.toFixed(1)}%</span>
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Optimized Monthly Revenue</p>
              <p className="text-3xl font-bold text-green-500">
                ${Math.round(optimization.optimized.monthlyRevenue).toLocaleString()}
              </p>
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span>Avg Job Value:</span>
                  <span className="text-green-600">
                    ${Math.round(optimization.optimized.averageJobValue).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Jobs/Month:</span>
                  <span className="text-green-600">{optimization.optimized.jobsPerMonth.toFixed(1)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Win Rate:</span>
                  <span className="text-green-600">{optimization.optimized.winRate.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="optimizations">Optimizations</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Key Metrics Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Monthly Revenue', current: optimization.current.monthlyRevenue, optimized: optimization.optimized.monthlyRevenue, format: (v: number) => `$${Math.round(v).toLocaleString()}` },
                { label: 'Avg Job Value', current: optimization.current.averageJobValue, optimized: optimization.optimized.averageJobValue, format: (v: number) => `$${Math.round(v).toLocaleString()}` },
                { label: 'Jobs/Month', current: optimization.current.jobsPerMonth, optimized: optimization.optimized.jobsPerMonth, format: (v: number) => v.toFixed(1) }
              ].map((metric, index) => {
                const improvement = metric.optimized - metric.current;
                const percentChange = metric.current > 0 ? (improvement / metric.current) * 100 : 0;
                
                return (
                  <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-2">{metric.label}</p>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">{metric.format(metric.current)}</span>
                      {improvement > 0 && (
                        <span className="text-sm text-green-600 flex items-center gap-1">
                          <ArrowUp className="w-4 h-4" />
                          {metric.format(metric.optimized)}
                        </span>
                      )}
                    </div>
                    {improvement > 0 && (
                      <div className="flex items-center gap-2">
                        <Progress value={Math.min(100, (metric.optimized / metric.current) * 100)} className="flex-1 h-2" />
                        <span className="text-xs text-green-600">+{percentChange.toFixed(1)}%</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="optimizations" className="space-y-4 mt-6">
            {optimization.optimizations.map((opt, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${getImpactColor(opt.impact)}`}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{opt.area}</h4>
                  <Badge variant={opt.impact === 'high' ? 'destructive' : opt.impact === 'medium' ? 'default' : 'secondary'}>
                    {opt.impact} impact
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current</p>
                    <p className="text-xl font-bold">
                      {opt.area.includes('Value') || opt.area.includes('Revenue')
                        ? `$${Math.round(opt.current).toLocaleString()}`
                        : opt.current.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Optimized</p>
                    <p className="text-xl font-bold text-green-600">
                      {opt.area.includes('Value') || opt.area.includes('Revenue')
                        ? `$${Math.round(opt.optimized).toLocaleString()}`
                        : opt.optimized.toFixed(1)}
                    </p>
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

