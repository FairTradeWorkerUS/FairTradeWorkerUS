import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Star, TrendingUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

interface ContractorReputationManagerProps {
  contractorId: string;
}

export function ContractorReputationManager({ contractorId }: ContractorReputationManagerProps) {
  const [reputation, setReputation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReputation();
  }, [contractorId]);

  const loadReputation = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const contractorJobs = allJobs.filter(j => j.contractorId === contractorId);
      const completedJobs = contractorJobs.filter(j => j.status === 'completed');
      
      const ratings = completedJobs
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const avgRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;

      const reputationScore = (avgRating / 5) * 100;
      const trustLevel = reputationScore >= 90 ? 'excellent' : reputationScore >= 75 ? 'good' : 'fair';

      setReputation({
        reputationScore,
        avgRating,
        totalReviews: ratings.length,
        trustLevel,
        completedJobs: completedJobs.length
      });
    } catch (error) {
      console.error('Failed to load reputation:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !reputation) {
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
          <Trophy className="w-5 h-5 text-primary" weight="duotone" />
          Reputation Manager
          <Badge variant={reputation.trustLevel === 'excellent' ? 'default' : 'secondary'}>
            {reputation.trustLevel}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="badges">Badges</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Reputation Score</p>
                <p className="text-2xl font-bold">{reputation.reputationScore.toFixed(1)}%</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Avg Rating</p>
                <p className="text-2xl font-bold">{reputation.avgRating.toFixed(1)}/5.0</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Total Reviews</p>
                <p className="text-2xl font-bold">{reputation.totalReviews}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

