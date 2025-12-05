import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, ChartLine } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';

export function BehavioralAnalyticsEngine() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const allUsers = await dataStore.getUsers();
      const allJobs = await dataStore.getJobs();
      
      const activeUsers = allUsers.filter(u => {
        const userJobs = allJobs.filter(j => j.homeownerId === u.id || j.contractorId === u.id);
        return userJobs.length > 0;
      });

      const engagementScore = (activeUsers.length / allUsers.length) * 100;
      const avgActionsPerUser = allJobs.length / allUsers.length;

      setAnalytics({
        totalUsers: allUsers.length,
        activeUsers: activeUsers.length,
        engagementScore,
        avgActionsPerUser,
        behaviorPatterns: [
          'Peak activity: 9-11 AM',
          'Most common action: Job browsing',
          'Average session: 12 minutes'
        ]
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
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
          <User className="w-5 h-5 text-primary" weight="duotone" />
          Behavioral Analytics Engine
          <Badge variant="default">{analytics.engagementScore.toFixed(0)}% engaged</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
            <TabsTrigger value="segments">Segments</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Total Users</p>
                <p className="text-2xl font-bold">{analytics.totalUsers}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Active Users</p>
                <p className="text-2xl font-bold">{analytics.activeUsers}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Avg Actions/User</p>
                <p className="text-2xl font-bold">{analytics.avgActionsPerUser.toFixed(1)}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

