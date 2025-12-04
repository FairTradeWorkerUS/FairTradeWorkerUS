import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ChartBar,
  Users,
  Briefcase,
  CurrencyDollar,
  MapPin,
  Target,
  Lightbulb,
  Building,
  Clock,
  Sparkle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface TerritoryMarketInsightsProps {
  territoryId?: string;
  countyName?: string;
  state?: string;
}

interface MarketMetrics {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  totalContractors: number;
  avgJobValue: number;
  marketGrowthRate: number;
  competitionLevel: 'low' | 'medium' | 'high';
  demandLevel: 'low' | 'medium' | 'high';
  avgBidCount: number;
  completionRate: number;
}

export function TerritoryMarketInsights({ territoryId, countyName, state }: TerritoryMarketInsightsProps) {
  const [metrics, setMetrics] = useState<MarketMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);

  useEffect(() => {
    loadMarketData();
  }, [territoryId, countyName, state]);

  const loadMarketData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter jobs for this territory
      let territoryJobs = allJobs;
      if (state) {
        territoryJobs = allJobs.filter(j => j.address.state === state);
      }
      if (countyName) {
        territoryJobs = territoryJobs.filter(j => 
          j.address.city.toLowerCase().includes(countyName.toLowerCase()) ||
          j.address.zip?.includes(countyName)
        );
      }

      // Calculate metrics
      const activeJobs = territoryJobs.filter(j => 
        j.status === 'posted' || j.status === 'bidding' || j.status === 'assigned' || j.status === 'in_progress'
      );
      const completedJobs = territoryJobs.filter(j => j.status === 'completed');
      
      const avgJobValue = territoryJobs.length > 0
        ? territoryJobs.reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0) / territoryJobs.length
        : 0;

      const avgBidCount = territoryJobs.length > 0
        ? territoryJobs.reduce((sum, j) => sum + j.bids.length, 0) / territoryJobs.length
        : 0;

      // Get unique contractors
      const contractorIds = new Set(
        territoryJobs.flatMap(j => j.bids.map(b => b.contractorId))
      );

      // Calculate growth (jobs in last 30 days vs previous 30 days)
      const now = new Date();
      const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const last60Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      
      const recentJobsCount = territoryJobs.filter(j => 
        new Date(j.createdAt) >= last30Days
      ).length;
      
      const previousJobsCount = territoryJobs.filter(j => {
        const created = new Date(j.createdAt);
        return created >= last60Days && created < last30Days;
      }).length;

      const growthRate = previousJobsCount > 0
        ? ((recentJobsCount - previousJobsCount) / previousJobsCount) * 100
        : recentJobsCount > 0 ? 100 : 0;

      // Determine competition level
      let competitionLevel: 'low' | 'medium' | 'high' = 'low';
      if (avgBidCount >= 5) competitionLevel = 'high';
      else if (avgBidCount >= 2) competitionLevel = 'medium';

      // Determine demand level
      let demandLevel: 'low' | 'medium' | 'high' = 'low';
      const jobsPerMonth = recentJobsCount;
      if (jobsPerMonth >= 10) demandLevel = 'high';
      else if (jobsPerMonth >= 5) demandLevel = 'medium';

      const completionRate = territoryJobs.length > 0
        ? (completedJobs.length / territoryJobs.length) * 100
        : 0;

      setMetrics({
        totalJobs: territoryJobs.length,
        activeJobs: activeJobs.length,
        completedJobs: completedJobs.length,
        totalContractors: contractorIds.size,
        avgJobValue,
        marketGrowthRate: growthRate,
        competitionLevel,
        demandLevel,
        avgBidCount,
        completionRate
      });

      // Get recent jobs for display
      const recent = territoryJobs
        .filter(j => new Date(j.createdAt) >= last30Days)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
      setRecentJobs(recent);
    } catch (error) {
      console.error('Failed to load market data:', error);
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
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Market Overview */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
            Market Overview
            {countyName && state && (
              <Badge variant="outline" className="ml-2">
                {countyName}, {state}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 rounded-lg bg-background/50">
              <Briefcase className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{metrics.totalJobs}</p>
              <p className="text-xs text-muted-foreground">Total Jobs</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background/50">
              <Users className="w-6 h-6 mx-auto mb-2 text-accent" />
              <p className="text-2xl font-bold">{metrics.totalContractors}</p>
              <p className="text-xs text-muted-foreground">Contractors</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background/50">
              <CurrencyDollar className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">${(metrics.avgJobValue / 1000).toFixed(1)}k</p>
              <p className="text-xs text-muted-foreground">Avg Job Value</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background/50">
              <TrendingUp className="w-6 h-6 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">
                {metrics.marketGrowthRate >= 0 ? '+' : ''}{metrics.marketGrowthRate.toFixed(0)}%
              </p>
              <p className="text-xs text-muted-foreground">Growth Rate</p>
            </div>
          </div>

          {/* Market Health Indicators */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Competition Level</span>
                <Badge
                  variant={
                    metrics.competitionLevel === 'high' ? 'destructive' :
                    metrics.competitionLevel === 'medium' ? 'secondary' : 'default'
                  }
                >
                  {metrics.competitionLevel === 'high' ? 'High' :
                   metrics.competitionLevel === 'medium' ? 'Medium' : 'Low'} Competition
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Average {metrics.avgBidCount.toFixed(1)} bids per job
                </p>
                <Progress
                  value={
                    metrics.competitionLevel === 'high' ? 100 :
                    metrics.competitionLevel === 'medium' ? 66 : 33
                  }
                  className="h-2"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Market Demand</span>
                <Badge
                  variant={
                    metrics.demandLevel === 'high' ? 'default' :
                    metrics.demandLevel === 'medium' ? 'secondary' : 'outline'
                  }
                >
                  {metrics.demandLevel === 'high' ? 'High' :
                   metrics.demandLevel === 'medium' ? 'Medium' : 'Low'} Demand
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  {metrics.activeJobs} active jobs available
                </p>
                <Progress
                  value={
                    metrics.demandLevel === 'high' ? 100 :
                    metrics.demandLevel === 'medium' ? 66 : 33
                  }
                  className="h-2"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Completion Rate</span>
                <Badge variant="outline">
                  {metrics.completionRate.toFixed(0)}%
                </Badge>
              </div>
              <Progress value={metrics.completionRate} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      {recentJobs.length > 0 && (
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" weight="duotone" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentJobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 rounded-lg bg-background/50 border border-border/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm line-clamp-1">{job.title}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {job.address.city}, {job.address.state}
                        </span>
                        {job.estimatedCost && (
                          <span className="flex items-center gap-1">
                            <CurrencyDollar className="w-3 h-3" />
                            ${(job.estimatedCost.max / 1000).toFixed(1)}k
                          </span>
                        )}
                        <span>{job.bids.length} bids</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs ml-2">
                      {job.urgency}
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Market Insights */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-primary" weight="duotone" />
            Market Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {metrics.competitionLevel === 'low' && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="flex items-start gap-2">
                <Sparkle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" weight="duotone" />
                <div>
                  <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">
                    Low Competition Opportunity
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-500">
                    This territory has lower competition levels. Great opportunity to establish yourself as a leading contractor in the area.
                  </p>
                </div>
              </div>
            </div>
          )}

          {metrics.demandLevel === 'high' && (
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" weight="duotone" />
                <div>
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">
                    High Demand Market
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-500">
                    Strong job demand with {metrics.activeJobs} active opportunities. Consider expanding your service area here.
                  </p>
                </div>
              </div>
            </div>
          )}

          {metrics.marketGrowthRate > 20 && (
            <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" weight="duotone" />
                <div>
                  <p className="text-sm font-medium text-purple-700 dark:text-purple-400 mb-1">
                    Rapidly Growing Market
                  </p>
                  <p className="text-xs text-purple-600 dark:text-purple-500">
                    Market is growing at {metrics.marketGrowthRate.toFixed(0)}%. Get in early to establish your presence.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

