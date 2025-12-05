import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Gear,
  CheckCircle,
  Clock,
  Warning,
  Users,
  Briefcase
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface OperationsDashboardProps {
  timeRange?: '7d' | '30d' | '90d';
}

export function OperationsDashboard({
  timeRange = '30d'
}: OperationsDashboardProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, [timeRange]);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      
      const periodJobs = allJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= days;
      });

      const activeJobs = periodJobs.filter(j => j.status === 'in_progress' || j.status === 'assigned');
      const completedJobs = periodJobs.filter(j => j.status === 'completed');
      const completionRate = periodJobs.length > 0 ? (completedJobs.length / periodJobs.length) * 100 : 0;

      setMetrics({
        activeJobs: activeJobs.length,
        completedJobs: completedJobs.length,
        completionRate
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
          <Gear className="w-5 h-5 text-primary" weight="duotone" />
          Operations Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Active Jobs</p>
            <p className="text-2xl font-bold">{metrics.activeJobs}</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Completed</p>
            <p className="text-2xl font-bold">{metrics.completedJobs}</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Completion Rate</p>
            <p className="text-2xl font-bold">{metrics.completionRate.toFixed(1)}%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

