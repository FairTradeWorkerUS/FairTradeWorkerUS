import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  CurrencyDollar,
  TrendUp,
  TrendDown,
  Calendar,
  ChartLine,
  Target,
  Sparkle,
  Warning,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Clock,
  Briefcase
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
  forecastPeriod?: '30d' | '90d' | '180d' | '1y' | '2y';
}

interface Forecast {
  period: string;
  projected: number;
  confidence: number;
  factors: string[];
  scenarios: {
    best: number;
    likely: number;
    worst: number;
  };
}

interface RevenueForecast {
  shortTerm: Forecast; // 30 days
  mediumTerm: Forecast; // 90 days
  longTerm: Forecast; // 1 year
  trends: {
    currentDaily: number;
    currentWeekly: number;
    currentMonthly: number;
    growthRate: number;
    volatility: number;
  };
  recommendations: string[];
}

export function RevenueForecasting({ 
  userId, 
  userRole = 'contractor',
  forecastPeriod = '1y'
}: RevenueForecastingProps) {
  const [forecast, setForecast] = useState<RevenueForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'short' | 'medium' | 'long' | 'scenarios'>('overview');

  useEffect(() => {
    loadForecast();
  }, [userId, userRole, forecastPeriod]);

  const loadForecast = async () => {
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

      const now = new Date();
      const completedJobs = userJobs.filter(j => j.status === 'completed');
      
      // Calculate current revenue metrics
      const last30Days = completedJobs.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      });
      
      const last7Days = last30Days.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 7;
      });

      const calculateRevenue = (jobs: Job[]) => {
        return jobs.reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
      };

      const revenue30 = calculateRevenue(last30Days);
      const revenue7 = calculateRevenue(last7Days);
      
      const currentDaily = revenue30 / 30;
      const currentWeekly = revenue30 / 4.3;
      const currentMonthly = revenue30;

      // Calculate growth rate
      const last60Days = completedJobs.filter(j => {
        const date = new Date(j.completedAt || j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 60;
      });
      
      const revenue60 = calculateRevenue(last60Days);
      const first30DaysRevenue = revenue60 - revenue30;
      const growthRate = first30DaysRevenue > 0 
        ? ((revenue30 - first30DaysRevenue) / first30DaysRevenue) * 100
        : 0;

      // Calculate volatility (coefficient of variation)
      const weeklyRevenues = [];
      for (let i = 0; i < 4; i++) {
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);
        
        const weekJobs = completedJobs.filter(j => {
          const date = new Date(j.completedAt || j.createdAt);
          return date >= weekStart && date < weekEnd;
        });
        
        weeklyRevenues.push(calculateRevenue(weekJobs));
      }
      
      const avgWeekly = weeklyRevenues.reduce((sum, r) => sum + r, 0) / weeklyRevenues.length;
      const variance = weeklyRevenues.reduce((sum, r) => sum + Math.pow(r - avgWeekly, 2), 0) / weeklyRevenues.length;
      const stdDev = Math.sqrt(variance);
      const volatility = avgWeekly > 0 ? (stdDev / avgWeekly) * 100 : 0;

      // Generate forecasts
      const dataPoints = completedJobs.length;
      const confidence30 = dataPoints >= 30 ? 85 : dataPoints >= 15 ? 70 : dataPoints >= 5 ? 60 : 40;
      const confidence90 = dataPoints >= 50 ? 80 : dataPoints >= 25 ? 65 : dataPoints >= 10 ? 55 : 35;
      const confidence365 = dataPoints >= 100 ? 75 : dataPoints >= 50 ? 60 : dataPoints >= 20 ? 50 : 30;

      // Forecast projections (using growth rate)
      const projected30 = currentMonthly * (1 + growthRate / 100);
      const projected90 = currentMonthly * 3 * (1 + growthRate / 100) * (1 + growthRate / 100);
      const projected365 = currentMonthly * 12 * Math.pow(1 + growthRate / 100, 12);

      // Generate scenarios
      const optimisticGrowth = growthRate * 1.5;
      const pessimisticGrowth = growthRate * 0.5;
      
      const generateScenarios = (base: number, growth: number) => ({
        best: base * (1 + optimisticGrowth / 100),
        likely: base * (1 + growth / 100),
        worst: base * (1 + pessimisticGrowth / 100)
      });

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (growthRate > 10) {
        recommendations.push('Strong growth trend - consider expanding capacity');
      } else if (growthRate < -5) {
        recommendations.push('Revenue declining - focus on high-value opportunities');
      }
      
      if (volatility > 30) {
        recommendations.push('High revenue volatility - diversify service offerings');
      }
      
      if (dataPoints < 20) {
        recommendations.push('Need more historical data for accurate forecasts');
      }
      
      if (recommendations.length === 0) {
        recommendations.push('Maintain current performance levels');
        recommendations.push('Explore opportunities in high-demand service categories');
      }

      setForecast({
        shortTerm: {
          period: '30 Days',
          projected: projected30,
          confidence: confidence30,
          factors: [
            growthRate > 0 ? `Growing at ${growthRate.toFixed(1)}% monthly` : 'Stable revenue',
            `Based on ${dataPoints} completed jobs`
          ],
          scenarios: generateScenarios(currentMonthly, growthRate)
        },
        mediumTerm: {
          period: '90 Days',
          projected: projected90,
          confidence: confidence90,
          factors: [
            `Projected growth: ${(growthRate * 3).toFixed(1)}% over 90 days`,
            `Current monthly run rate: $${Math.round(currentMonthly).toLocaleString()}`
          ],
          scenarios: generateScenarios(currentMonthly * 3, growthRate)
        },
        longTerm: {
          period: '1 Year',
          projected: projected365,
          confidence: confidence365,
          factors: [
            `Annual projection based on current trends`,
            `Growth rate: ${growthRate.toFixed(1)}% monthly`,
            volatility > 20 ? 'High volatility expected' : 'Stable growth pattern'
          ],
          scenarios: generateScenarios(currentMonthly * 12, growthRate)
        },
        trends: {
          currentDaily,
          currentWeekly,
          currentMonthly,
          growthRate,
          volatility
        },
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

  const renderForecast = (forecastItem: Forecast) => {
    return (
      <div className="p-4 rounded-lg bg-background/50 border border-border/50">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold">{forecastItem.period}</h4>
          <Badge variant="secondary">{forecastItem.confidence}% confidence</Badge>
        </div>
        
        <div className="mb-4">
          <p className="text-3xl font-bold mb-1">
            ${Math.round(forecastItem.projected).toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">Projected revenue</p>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Best Case</span>
            <span className="font-semibold text-green-500">
              ${Math.round(forecastItem.scenarios.best).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Likely</span>
            <span className="font-semibold">
              ${Math.round(forecastItem.scenarios.likely).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Worst Case</span>
            <span className="font-semibold text-red-500">
              ${Math.round(forecastItem.scenarios.worst).toLocaleString()}
            </span>
          </div>
        </div>

        {forecastItem.factors.length > 0 && (
          <div className="pt-3 border-t">
            <p className="text-xs font-medium mb-2">Key Factors:</p>
            <ul className="space-y-1">
              {forecastItem.factors.map((factor, index) => (
                <li key={index} className="text-xs text-muted-foreground flex items-start gap-1">
                  <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  {factor}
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
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Revenue Forecasting
          <Badge variant="secondary">AI-Powered</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Current Trends */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Current Revenue Trends</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Daily</p>
              <p className="text-lg font-bold">${Math.round(forecast.trends.currentDaily).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Weekly</p>
              <p className="text-lg font-bold">${Math.round(forecast.trends.currentWeekly).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Monthly</p>
              <p className="text-lg font-bold">${Math.round(forecast.trends.currentMonthly).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Growth Rate</p>
              <p className={`text-lg font-bold ${forecast.trends.growthRate >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {forecast.trends.growthRate >= 0 ? '+' : ''}{forecast.trends.growthRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="short">30 Days</TabsTrigger>
            <TabsTrigger value="medium">90 Days</TabsTrigger>
            <TabsTrigger value="long">1 Year</TabsTrigger>
            <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {renderForecast(forecast.shortTerm)}
            {renderForecast(forecast.mediumTerm)}
            
            {forecast.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-2">
                  {forecast.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="short" className="mt-6">
            {renderForecast(forecast.shortTerm)}
          </TabsContent>

          <TabsContent value="medium" className="mt-6">
            {renderForecast(forecast.mediumTerm)}
          </TabsContent>

          <TabsContent value="long" className="mt-6">
            {renderForecast(forecast.longTerm)}
          </TabsContent>

          <TabsContent value="scenarios" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-400">Best Case</h4>
                <p className="text-2xl font-bold text-green-600">
                  ${Math.round(forecast.longTerm.scenarios.best).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-2">Optimistic growth scenario</p>
              </div>
              
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">Likely</h4>
                <p className="text-2xl font-bold text-blue-600">
                  ${Math.round(forecast.longTerm.scenarios.likely).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-2">Most probable outcome</p>
              </div>
              
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-400">Worst Case</h4>
                <p className="text-2xl font-bold text-red-600">
                  ${Math.round(forecast.longTerm.scenarios.worst).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-2">Conservative estimate</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

