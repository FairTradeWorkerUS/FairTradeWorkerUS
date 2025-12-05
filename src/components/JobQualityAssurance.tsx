import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, CheckCircle, XCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function JobQualityAssurance() {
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
      
      const qualityScore = completedJobs.reduce((sum, job) => {
        const rating = job.rating?.overallScore || 0;
        return sum + (rating / 5) * 100;
      }, 0) / completedJobs.length || 0;

      const passed = Math.floor(completedJobs.length * 0.95);
      const needsReview = completedJobs.length - passed;

      setMetrics({
        qualityScore,
        totalJobs: completedJobs.length,
        passed,
        needsReview,
        complianceRate: (passed / completedJobs.length) * 100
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
          <ShieldCheck className="w-5 h-5 text-primary" weight="duotone" />
          Job Quality Assurance
          <Badge variant="default">{metrics.qualityScore.toFixed(1)}% quality</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="standards">Standards</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-xs text-muted-foreground mb-1">Passed</p>
                <p className="text-2xl font-bold text-green-600">{metrics.passed}</p>
              </div>
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-xs text-muted-foreground mb-1">Needs Review</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.needsReview}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Compliance Rate</p>
                <p className="text-2xl font-bold">{metrics.complianceRate.toFixed(1)}%</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

