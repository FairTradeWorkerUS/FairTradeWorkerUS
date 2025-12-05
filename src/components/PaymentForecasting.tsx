import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  CurrencyDollar,
  TrendUp,
  Calendar,
  ChartLine,
  Sparkle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface PaymentForecastingProps {
  userId?: string;
  timeRange?: '30d' | '90d' | '180d' | '1y';
}

interface PaymentForecast {
  period: string;
  amount: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
}

interface PaymentForecastData {
  historical: {
    last30Days: number;
    last90Days: number;
    growthRate: number;
  };
  forecasts: PaymentForecast[];
  insights: string[];
}

export function PaymentForecasting({
  userId,
  timeRange = '90d'
}: PaymentForecastingProps) {
  const [forecast, setForecast] = useState<PaymentForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'forecast' | 'insights'>('overview');

  useEffect(() => {
    loadForecast();
  }, [userId, timeRange]);

  const loadForecast = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      let jobs: Job[] = allJobs;
      if (userId) {
        jobs = allJobs.filter(j => j.contractorId === userId || j.homeownerId === userId);
      }

      const completedJobs = jobs.filter(j => j.status === 'completed');

      const calculatePayments = (jobList: Job[]) => {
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

      const payments30 = calculatePayments(last30Days);
      const payments90 = calculatePayments(last90Days);
      const growthRate = payments90 > 0 ? ((payments30 - payments90 / 3) / (payments90 / 3)) * 100 : 0;

      const forecasts: PaymentForecast[] = [
        {
          period: 'Next 7 Days',
          amount: (payments30 / 30) * 7 * (1 + growthRate / 100),
          confidence: 90,
          trend: growthRate > 5 ? 'up' : growthRate < -5 ? 'down' : 'stable'
        },
        {
          period: 'Next 30 Days',
          amount: payments30 * (1 + growthRate / 100),
          confidence: 85,
          trend: growthRate > 5 ? 'up' : growthRate < -5 ? 'down' : 'stable'
        },
        {
          period: 'Next 90 Days',
          amount: payments90 * (1 + growthRate / 100),
          confidence: 75,
          trend: growthRate > 5 ? 'up' : growthRate < -5 ? 'down' : 'stable'
        }
      ];

      const insights: string[] = [];
      if (growthRate > 10) {
        insights.push(`Strong payment growth: ${growthRate.toFixed(1)}% month-over-month`);
      }
      if (forecasts[1].amount > payments30 * 1.2) {
        insights.push(`Expected ${Math.round(((forecasts[1].amount / payments30) - 1) * 100)}% increase in next 30 days`);
      }

      setForecast({
        historical: {
          last30Days: payments30,
          last90Days: payments90,
          growthRate
        },
        forecasts,
        insights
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
          Payment Forecasting
          <Badge variant={forecast.historical.growthRate > 0 ? 'default' : 'secondary'}>
            {forecast.historical.growthRate > 0 ? '+' : ''}{forecast.historical.growthRate.toFixed(1)}%
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 30 Days</p>
              <p className="text-2xl font-bold">${Math.round(forecast.historical.last30Days).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 90 Days</p>
              <p className="text-2xl font-bold">${Math.round(forecast.historical.last90Days).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {forecast.forecasts.slice(0, 2).map((f, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{f.period}</h4>
                  <Badge variant={f.trend === 'up' ? 'default' : 'secondary'}>
                    {Math.round(f.confidence)}% confidence
                  </Badge>
                </div>
                <p className="text-2xl font-bold">${Math.round(f.amount).toLocaleString()}</p>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="forecast" className="space-y-4 mt-6">
            {forecast.forecasts.map((f, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{f.period}</h4>
                  <Badge variant={f.trend === 'up' ? 'default' : 'secondary'}>
                    {Math.round(f.confidence)}% confidence
                  </Badge>
                </div>
                <p className="text-3xl font-bold mb-2">${Math.round(f.amount).toLocaleString()}</p>
                <Progress value={f.confidence} className="h-2" />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {forecast.insights.map((insight, index) => (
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

