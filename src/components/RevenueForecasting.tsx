import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  CurrencyDollar,
  TrendUp,
  TrendDown,
  ChartLine,
  Calendar,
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
import type { Job } from '@/lib/types';

interface RevenueForecastingProps {
  userId?: string;
  userRole?: 'homeowner' | 'contractor' | 'operator';
  timeRange?: '30d' | '90d' | '180d' | '1y';
}

interface Forecast {
  period: string;
  revenue: number;
  confidence: number;
  factors: string[];
  trend: 'up' | 'down' | 'stable';
}

interface RevenueForecast {
  historical: {
    last30Days: number;
    last90Days: number;
    last180Days: number;
    growthRate: number;
  };
  forecasts: Forecast[];
  breakdown: {
    category: string;
    current: number;
    forecasted: number;
    growth: number;
  }[];
  insights: string[];
  recommendations: string[];
}

export function RevenueForecasting({
  userId,
  userRole = 'contractor',
  timeRange = '90d'
}: RevenueForecastingProps) {
  const [forecast, setForecast] = useState<RevenueForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'forecast' | 'breakdown' | 'insights'>('overview');

  useEffect(() => {
    loadForecast();
  }, [userId, userRole, timeRange]);

  const loadForecast = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      // Filter jobs
      let jobs: Job[] = allJobs;
      if (userId) {
        if (userRole === 'contractor') {
          jobs = allJobs.filter(j => j.contractorId === userId);
        } else {
          jobs = allJobs.filter(j => j.homeownerId === userId);
        }
      }

      const completedJobs = jobs.filter(j => j.status === 'completed');

      // Calculate historical revenue
      const calculateRevenue = (jobList: Job[]) => {
        return jobList.reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
      };

      const last30Days = completedJobs.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      });

      const last90Days = completedJobs.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 90;
      });

      const last180Days = completedJobs.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 180;
      });

      const revenue30 = calculateRevenue(last30Days);
      const revenue90 = calculateRevenue(last90Days);
      const revenue180 = calculateRevenue(last180Days);

      // Calculate growth rate
      const monthlyRate30 = revenue30;
      const monthlyRate90 = revenue90 / 3;
      const growthRate = monthlyRate90 > 0 ? ((monthlyRate30 - monthlyRate90) / monthlyRate90) * 100 : 0;

      // Generate forecasts
      const forecasts: Forecast[] = [];
      const periods = [
        { name: 'Next 7 Days', days: 7 },
        { name: 'Next 30 Days', days: 30 },
        { name: 'Next 90 Days', days: 90 },
        { name: 'Next 180 Days', days: 180 }
      ];

      periods.forEach(period => {
        const baseRevenue = (monthlyRate30 / 30) * period.days;
        const growthFactor = 1 + (growthRate / 100);
        const predictedRevenue = baseRevenue * growthFactor;
        
        // Confidence decreases with time
        const confidence = Math.max(50, 95 - (period.days / 10));
        
        const trend: 'up' | 'down' | 'stable' = growthRate > 5 ? 'up' : growthRate < -5 ? 'down' : 'stable';
        
        const factors: string[] = [];
        if (growthRate > 5) factors.push('Strong growth trend');
        if (last30Days.length > last90Days.length / 3) factors.push('Accelerating activity');
        if (period.days <= 30) factors.push('High confidence short-term forecast');

        forecasts.push({
          period: period.name,
          revenue: predictedRevenue,
          confidence,
          factors,
          trend
        });
      });

      // Category breakdown
      const categoryMap = new Map<string, { current: number; jobs: Job[] }>();
      last30Days.forEach(job => {
        const cat = job.serviceCategory || 'Other';
        const current = categoryMap.get(cat) || { current: 0, jobs: [] };
        current.current += calculateRevenue([job]);
        current.jobs.push(job);
        categoryMap.set(cat, current);
      });

      const breakdown = Array.from(categoryMap.entries()).map(([cat, data]) => {
        const forecasted = data.current * (1 + growthRate / 100);
        return {
          category: cat,
          current: data.current,
          forecasted,
          growth: forecasted - data.current
        };
      }).sort((a, b) => b.current - a.current).slice(0, 10);

      // Generate insights
      const insights: string[] = [];
      
      if (growthRate > 10) {
        insights.push(`Strong revenue growth: ${growthRate.toFixed(1)}% month-over-month`);
      } else if (growthRate < -10) {
        insights.push(`Revenue declining: ${Math.abs(growthRate).toFixed(1)}% month-over-month`);
      }

      if (forecasts[1].revenue > revenue30 * 1.2) {
        insights.push(`Expected ${Math.round(((forecasts[1].revenue / revenue30) - 1) * 100)}% increase in next 30 days`);
      }

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (growthRate > 10) {
        recommendations.push('Maintain current growth trajectory');
        recommendations.push('Consider scaling operations to meet demand');
      } else if (growthRate < -5) {
        recommendations.push('Review and adjust business strategy');
        recommendations.push('Focus on customer retention and new opportunities');
      }

      if (breakdown.length > 0) {
        const topCategory = breakdown[0];
        if (topCategory.growth > 0) {
          recommendations.push(`Focus on ${topCategory.category} - highest growth category`);
        }
      }

      if (recommendations.length === 0) {
        recommendations.push('Revenue forecast looks stable');
        recommendations.push('Continue monitoring trends');
      }

      setForecast({
        historical: {
          last30Days: revenue30,
          last90Days: revenue90,
          last180Days: revenue180,
          growthRate
        },
        forecasts,
        breakdown,
        insights,
        recommendations
      });
    } catch (error) {
      console.error('Failed to load forecast:', error);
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

  if (!forecast) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <CurrencyDollar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No forecast data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Revenue Forecasting
          <Badge variant={forecast.historical.growthRate > 0 ? 'default' : 'secondary'}>
            {forecast.historical.growthRate > 0 ? '+' : ''}{forecast.historical.growthRate.toFixed(1)}% growth
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Historical Overview */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Historical Revenue</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 30 Days</p>
              <p className="text-2xl font-bold">${Math.round(forecast.historical.last30Days).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 90 Days</p>
              <p className="text-2xl font-bold">${Math.round(forecast.historical.last90Days).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 180 Days</p>
              <p className="text-2xl font-bold">${Math.round(forecast.historical.last180Days).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {forecast.forecasts.slice(0, 2).map((f, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{f.period}</h4>
                  {f.trend === 'up' ? (
                    <TrendUp className="w-5 h-5 text-green-500" />
                  ) : f.trend === 'down' ? (
                    <TrendDown className="w-5 h-5 text-red-500" />
                  ) : (
                    <ChartLine className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
                <p className="text-2xl font-bold mb-2">${Math.round(f.revenue).toLocaleString()}</p>
                <div className="flex items-center gap-2">
                  <Progress value={f.confidence} className="flex-1 h-2" />
                  <span className="text-xs text-muted-foreground">{Math.round(f.confidence)}% confidence</span>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="forecast" className="space-y-4 mt-6">
            {forecast.forecasts.map((f, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{f.period}</h4>
                    <p className="text-xs text-muted-foreground capitalize">{f.trend} trend</p>
                  </div>
                  <Badge variant={f.trend === 'up' ? 'default' : f.trend === 'down' ? 'destructive' : 'secondary'}>
                    {Math.round(f.confidence)}% confidence
                  </Badge>
                </div>
                <p className="text-3xl font-bold mb-3">${Math.round(f.revenue).toLocaleString()}</p>
                {f.factors.length > 0 && (
                  <div className="pt-3 border-t">
                    <p className="text-xs font-medium mb-2">Key Factors:</p>
                    <ul className="space-y-1">
                      {f.factors.map((factor, fIndex) => (
                        <li key={fIndex} className="text-xs flex items-start gap-1">
                          <Sparkle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </TabsContent>

          <TabsContent value="breakdown" className="space-y-4 mt-6">
            {forecast.breakdown.map((item, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{item.category}</h4>
                  <Badge variant={item.growth > 0 ? 'default' : 'secondary'}>
                    {item.growth > 0 ? '+' : ''}${Math.round(item.growth).toLocaleString()}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current</p>
                    <p className="text-xl font-bold">${Math.round(item.current).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Forecasted</p>
                    <p className="text-xl font-bold text-green-600">${Math.round(item.forecasted).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {forecast.insights.length > 0 && (
              <div className="space-y-2 mb-4">
                {forecast.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Target className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            )}
            {forecast.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {forecast.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
