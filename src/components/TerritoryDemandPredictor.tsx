import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, TrendingUp } from '@phosphor-icons/react';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function TerritoryDemandPredictor() {
  const [demand, setDemand] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDemand();
  }, []);

  const loadDemand = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      const last30Days = allJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      });

      const dailyRate = last30Days.length / 30;
      const next30Days = Math.round(dailyRate * 30 * 1.1);
      const next90Days = Math.round(dailyRate * 90 * 1.15);

      setDemand({
        current: last30Days.length,
        next30Days,
        next90Days,
        growthRate: 10
      });
    } catch (error) {
      console.error('Failed to load demand:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !demand) {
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
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Territory Demand Predictor
          <Badge variant="default">+{demand.growthRate}% growth</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Current (30d)</p>
            <p className="text-2xl font-bold">{demand.current}</p>
          </div>
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-xs text-muted-foreground mb-1">Next 30 Days</p>
            <p className="text-2xl font-bold text-green-600">{demand.next30Days}</p>
          </div>
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-xs text-muted-foreground mb-1">Next 90 Days</p>
            <p className="text-2xl font-bold text-blue-600">{demand.next90Days}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

