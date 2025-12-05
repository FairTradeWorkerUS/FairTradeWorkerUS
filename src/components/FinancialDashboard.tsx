import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  CurrencyDollar,
  TrendingUp,
  TrendingDown,
  ChartLine,
  Wallet,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface FinancialDashboardProps {
  timeRange?: '7d' | '30d' | '90d' | '1y';
}

interface FinancialMetrics {
  revenue: {
    total: number;
    recurring: number;
    oneTime: number;
    growth: number;
  };
  expenses: {
    total: number;
    platform: number;
    processing: number;
  };
  profit: {
    total: number;
    margin: number;
    growth: number;
  };
  trends: {
    revenue: number[];
    expenses: number[];
    profit: number[];
  };
}

export function FinancialDashboard({
  timeRange = '30d'
}: FinancialDashboardProps) {
  const [metrics, setMetrics] = useState<FinancialMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, [timeRange]);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
      
      const periodJobs = allJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= days;
      });

      const completedJobs = periodJobs.filter(j => j.status === 'completed');
      
      const totalRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      // Estimate expenses (platform fees, processing fees)
      const platformFee = totalRevenue * 0.05; // 5% platform fee
      const processingFee = totalRevenue * 0.029; // 2.9% processing fee
      const totalExpenses = platformFee + processingFee;

      const totalProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

      setMetrics({
        revenue: {
          total: totalRevenue,
          recurring: 0, // Would calculate from subscriptions
          oneTime: totalRevenue,
          growth: 0 // Would calculate from previous period
        },
        expenses: {
          total: totalExpenses,
          platform: platformFee,
          processing: processingFee
        },
        profit: {
          total: totalProfit,
          margin: profitMargin,
          growth: 0
        },
        trends: {
          revenue: [totalRevenue],
          expenses: [totalExpenses],
          profit: [totalProfit]
        }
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
          <CurrencyDollar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No financial data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Financial Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
            <p className="text-3xl font-bold">${Math.round(metrics.revenue.total).toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-xs text-muted-foreground mb-1">Total Expenses</p>
            <p className="text-3xl font-bold">${Math.round(metrics.expenses.total).toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-xs text-muted-foreground mb-1">Net Profit</p>
            <p className="text-3xl font-bold">${Math.round(metrics.profit.total).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">Margin: {metrics.profit.margin.toFixed(1)}%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

