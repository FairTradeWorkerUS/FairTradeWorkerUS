import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendUp, Calculator } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function ROIAnalyzer() {
  const [roi, setRoi] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadROI();
  }, []);

  const loadROI = async () => {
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

      const investment = 100000; // Platform investment
      const roi = ((totalRevenue - investment) / investment) * 100;

      setRoi({
        revenue: totalRevenue,
        investment,
        profit: totalRevenue - investment,
        roi,
        paybackPeriod: investment > 0 ? (investment / (totalRevenue / 12)) : 0
      });
    } catch (error) {
      console.error('Failed to load ROI:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !roi) {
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
          ROI Analyzer
          <Badge variant={roi.roi > 0 ? 'default' : 'destructive'}>
            {roi.roi > 0 ? '+' : ''}{roi.roi.toFixed(1)}% ROI
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                <p className="text-2xl font-bold">${Math.round(roi.revenue).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Investment</p>
                <p className="text-2xl font-bold">${Math.round(roi.investment).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-xs text-muted-foreground mb-1">Net Profit</p>
                <p className="text-2xl font-bold text-green-600">${Math.round(roi.profit).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <p className="text-xs text-muted-foreground mb-1">Payback Period</p>
                <p className="text-2xl font-bold">{roi.paybackPeriod.toFixed(1)} months</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

