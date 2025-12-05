import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, TrendingUp, Users } from '@phosphor-icons/react';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function CustomerSuccessDashboard() {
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
      
      const ratings = completedJobs
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const avgRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;

      const satisfactionScore = (avgRating / 5) * 100;
      const retentionRate = 85; // Would calculate from actual data
      const nps = 72; // Net Promoter Score

      setMetrics({
        satisfactionScore,
        retentionRate,
        nps,
        avgRating,
        totalCustomers: new Set(allJobs.map(j => j.homeownerId)).size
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
          <Heart className="w-5 h-5 text-primary" weight="duotone" />
          Customer Success Dashboard
          <Badge variant="default">NPS: {metrics.nps}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Satisfaction</p>
            <p className="text-2xl font-bold">{metrics.satisfactionScore.toFixed(0)}%</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Retention</p>
            <p className="text-2xl font-bold">{metrics.retentionRate}%</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Avg Rating</p>
            <p className="text-2xl font-bold">{metrics.avgRating.toFixed(1)}</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Customers</p>
            <p className="text-2xl font-bold">{metrics.totalCustomers}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

