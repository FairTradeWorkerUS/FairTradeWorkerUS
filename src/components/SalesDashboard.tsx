import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendUp, Target, Users } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function SalesDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const completedJobs = allJobs.filter(j => j.status === 'completed');
      
      const totalRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      const conversionRate = allJobs.length > 0 ? (completedJobs.length / allJobs.length) * 100 : 0;
      const avgDealSize = completedJobs.length > 0 ? totalRevenue / completedJobs.length : 0;

      setMetrics({
        totalRevenue,
        conversionRate,
        avgDealSize,
        totalDeals: completedJobs.length,
        pipeline: allJobs.filter(j => j.status === 'bidding' || j.status === 'in_progress').length
      });
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !metrics) {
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

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendUp className="w-5 h-5 text-primary" weight="duotone" />
          Sales Dashboard
          <Badge variant="default">{metrics.conversionRate.toFixed(1)}% conversion</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                <p className="text-2xl font-bold">${Math.round(metrics.totalRevenue).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Conversion Rate</p>
                <p className="text-2xl font-bold">{metrics.conversionRate.toFixed(1)}%</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Avg Deal Size</p>
                <p className="text-2xl font-bold">${Math.round(metrics.avgDealSize).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Pipeline</p>
                <p className="text-2xl font-bold">{metrics.pipeline}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

