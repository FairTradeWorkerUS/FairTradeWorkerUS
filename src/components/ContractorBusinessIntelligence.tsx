import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartLine,
  TrendUp,
  TrendDown,
  CurrencyDollar,
  Briefcase,
  Star,
  Clock,
  Target,
  Users,
  Calendar,
  MapPin,
  Trophy,
  Sparkle,
  Warning,
  CheckCircle,
  Lightbulb,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ContractorBusinessIntelligenceProps {
  contractorId: string;
  timeRange?: '7d' | '30d' | '90d' | '1y' | 'all';
}

interface BusinessIntelligence {
  revenue: {
    total: number;
    monthly: number;
    weekly: number;
    daily: number;
    trend: number;
    projections: {
      next30Days: number;
      next90Days: number;
    };
  };
  performance: {
    winRate: number;
    averageBidValue: number;
    averageJobValue: number;
    profitMargin: number;
    efficiency: number;
  };
  market: {
    marketShare: number;
    competitivePosition: 'leader' | 'strong' | 'average' | 'emerging';
    averageRating: number;
    totalReviews: number;
  };
  opportunities: {
    potentialRevenue: number;
    activeLeads: number;
    conversionRate: number;
    recommendedActions: string[];
  };
  insights: string[];
}

export function ContractorBusinessIntelligence({ 
  contractorId, 
  timeRange = '30d' 
}: ContractorBusinessIntelligenceProps) {
  const [intelligence, setIntelligence] = useState<BusinessIntelligence | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'performance' | 'opportunities' | 'insights'>('overview');

  useEffect(() => {
    loadBusinessIntelligence();
  }, [contractorId, timeRange]);

  const loadBusinessIntelligence = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      const contractor = allUsers.find(u => u.id === contractorId);
      if (!contractor) return;

      // Get contractor's jobs
      const contractorJobs = allJobs.filter(j => j.contractorId === contractorId);
      const now = new Date();
      
      // Time filter
      const timeFilter = (job: Job) => {
        const jobDate = new Date(job.createdAt);
        const diffMs = now.getTime() - jobDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        
        switch (timeRange) {
          case '7d': return diffDays <= 7;
          case '30d': return diffDays <= 30;
          case '90d': return diffDays <= 90;
          case '1y': return diffDays <= 365;
          default: return true;
        }
      };

      const filteredJobs = contractorJobs.filter(timeFilter);
      const completedJobs = filteredJobs.filter(j => j.status === 'completed');
      
      // Calculate revenue
      const totalRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      const dailyRevenue = totalRevenue / (timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365);
      const weeklyRevenue = dailyRevenue * 7;
      const monthlyRevenue = dailyRevenue * 30;

      // Revenue trend (compare first half vs second half)
      const sortedByDate = [...completedJobs].sort((a, b) => 
        new Date(a.completedAt || a.createdAt).getTime() - new Date(b.completedAt || b.createdAt).getTime()
      );
      const midpoint = Math.floor(sortedByDate.length / 2);
      const firstHalf = sortedByDate.slice(0, midpoint);
      const secondHalf = sortedByDate.slice(midpoint);
      
      const firstHalfRevenue = firstHalf.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      
      const secondHalfRevenue = secondHalf.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);
      
      const revenueTrend = firstHalfRevenue > 0
        ? ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100
        : 0;

      // Performance metrics
      const allBids = filteredJobs.reduce((sum, job) => sum + (job.bids?.length || 0), 0);
      const acceptedBids = filteredJobs.filter(j => j.contractorId === contractorId && j.status !== 'posted').length;
      const winRate = allBids > 0 ? (acceptedBids / allBids) * 100 : 0;

      const bidValues = filteredJobs
        .flatMap(j => j.bids || [])
        .map(b => b.amount || 0)
        .filter(a => a > 0);
      const averageBidValue = bidValues.length > 0
        ? bidValues.reduce((sum, b) => sum + b, 0) / bidValues.length
        : 0;

      const jobValues = completedJobs
        .map(j => {
          const cost = j.estimatedCost || j.actualCost;
          if (!cost) return null;
          return typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        })
        .filter((v): v is number => v !== null && typeof v === 'number' && v > 0);
      const averageJobValue = jobValues.length > 0
        ? jobValues.reduce((sum, v) => sum + v, 0) / jobValues.length
        : 0;

      // Market metrics
      const ratings = completedJobs
        .map(j => j.rating?.overallScore)
        .filter((r): r is number => r !== null && typeof r === 'number');
      const averageRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;

      // Generate insights and recommendations
      const insights: string[] = [];
      const recommendedActions: string[] = [];

      if (revenueTrend > 15) {
        insights.push(`Strong revenue growth: ${revenueTrend.toFixed(1)}% increase`);
      } else if (revenueTrend < -10) {
        insights.push(`Revenue declining: ${Math.abs(revenueTrend).toFixed(1)}% decrease`);
        recommendedActions.push('Focus on high-value job opportunities');
      }

      if (winRate > 30) {
        insights.push(`Excellent win rate: ${winRate.toFixed(1)}% of bids accepted`);
      } else if (winRate < 15) {
        insights.push(`Win rate below average: ${winRate.toFixed(1)}%`);
        recommendedActions.push('Review bidding strategy and pricing competitiveness');
      }

      if (averageRating >= 4.5) {
        insights.push(`Outstanding ratings: ${averageRating.toFixed(1)}/5.0 average`);
      } else if (averageRating < 4.0) {
        insights.push(`Ratings need improvement: ${averageRating.toFixed(1)}/5.0`);
        recommendedActions.push('Focus on quality and communication to improve ratings');
      }

      if (monthlyRevenue > 50000) {
        insights.push(`High-performing business: $${Math.round(monthlyRevenue / 1000)}k monthly revenue`);
      }

      if (recommendedActions.length === 0) {
        recommendedActions.push('Maintain current performance standards');
        recommendedActions.push('Explore new service categories for growth');
      }

      // Competitive position
      let competitivePosition: BusinessIntelligence['market']['competitivePosition'] = 'emerging';
      if (averageRating >= 4.5 && completedJobs.length > 50) {
        competitivePosition = 'leader';
      } else if (averageRating >= 4.0 && completedJobs.length > 20) {
        competitivePosition = 'strong';
      } else if (averageRating >= 3.5) {
        competitivePosition = 'average';
      }

      setIntelligence({
        revenue: {
          total: totalRevenue,
          monthly: monthlyRevenue,
          weekly: weeklyRevenue,
          daily: dailyRevenue,
          trend: revenueTrend,
          projections: {
            next30Days: monthlyRevenue * (1 + revenueTrend / 100),
            next90Days: monthlyRevenue * 3 * (1 + revenueTrend / 100)
          }
        },
        performance: {
          winRate,
          averageBidValue,
          averageJobValue,
          profitMargin: 25, // Placeholder
          efficiency: 85 // Placeholder
        },
        market: {
          marketShare: 0, // Placeholder - would need market data
          competitivePosition,
          averageRating,
          totalReviews: ratings.length
        },
        opportunities: {
          potentialRevenue: averageJobValue * filteredJobs.filter(j => j.status === 'posted' || j.status === 'bidding').length,
          activeLeads: filteredJobs.filter(j => j.status === 'posted' || j.status === 'bidding').length,
          conversionRate: winRate,
          recommendedActions
        },
        insights
      });
    } catch (error) {
      console.error('Failed to load business intelligence:', error);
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

  if (!intelligence) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartLine className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No business intelligence data available</p>
        </CardContent>
      </Card>
    );
  }

  const getCompetitiveColor = (position: string) => {
    switch (position) {
      case 'leader': return 'text-purple-500';
      case 'strong': return 'text-blue-500';
      case 'average': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
          Business Intelligence
          <Badge 
            className={getCompetitiveColor(intelligence.market.competitivePosition)}
            variant="outline"
          >
            {intelligence.market.competitivePosition.charAt(0).toUpperCase() + intelligence.market.competitivePosition.slice(1)}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <CurrencyDollar className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-muted-foreground">Total Revenue</span>
                </div>
                <p className="text-2xl font-bold">${Math.round(intelligence.revenue.total).toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  {intelligence.revenue.trend >= 0 ? (
                    <ArrowUp className="w-3 h-3 text-green-500" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-red-500" />
                  )}
                  <span className={`text-xs ${intelligence.revenue.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {intelligence.revenue.trend >= 0 ? '+' : ''}{intelligence.revenue.trend.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-muted-foreground">Win Rate</span>
                </div>
                <p className="text-2xl font-bold">{intelligence.performance.winRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {intelligence.opportunities.activeLeads} active leads
                </p>
              </div>
              
              <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Star className="w-4 h-4 text-purple-500" />
                  <span className="text-xs text-muted-foreground">Avg Rating</span>
                </div>
                <p className="text-2xl font-bold">{intelligence.market.averageRating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {intelligence.market.totalReviews} reviews
                </p>
              </div>
              
              <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Briefcase className="w-4 h-4 text-orange-500" />
                  <span className="text-xs text-muted-foreground">Avg Job Value</span>
                </div>
                <p className="text-2xl font-bold">${Math.round(intelligence.performance.averageJobValue).toLocaleString()}</p>
              </div>
            </div>

            {/* Competitive Position */}
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Competitive Position</span>
                <Badge className={getCompetitiveColor(intelligence.market.competitivePosition)}>
                  {intelligence.market.competitivePosition.charAt(0).toUpperCase() + intelligence.market.competitivePosition.slice(1)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Based on your ratings and completed jobs, you're positioned as a {intelligence.market.competitivePosition} in the market.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Monthly Revenue</p>
                <p className="text-3xl font-bold">${Math.round(intelligence.revenue.monthly).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Weekly Revenue</p>
                <p className="text-3xl font-bold">${Math.round(intelligence.revenue.weekly).toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Daily Revenue</p>
                <p className="text-3xl font-bold">${Math.round(intelligence.revenue.daily).toLocaleString()}</p>
              </div>
            </div>

            {/* Revenue Projections */}
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <h4 className="text-sm font-semibold mb-3">Revenue Projections</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Next 30 Days</span>
                    <span className="text-lg font-bold">${Math.round(intelligence.revenue.projections.next30Days).toLocaleString()}</span>
                  </div>
                  <Progress value={Math.min(100, (intelligence.revenue.projections.next30Days / 100000) * 100)} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Next 90 Days</span>
                    <span className="text-lg font-bold">${Math.round(intelligence.revenue.projections.next90Days).toLocaleString()}</span>
                  </div>
                  <Progress value={Math.min(100, (intelligence.revenue.projections.next90Days / 300000) * 100)} className="h-2" />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6 mt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <p className="text-2xl font-bold">{intelligence.performance.winRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Win Rate</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <CurrencyDollar className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">${Math.round(intelligence.performance.averageBidValue).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Avg Bid Value</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Briefcase className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">${Math.round(intelligence.performance.averageJobValue).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Avg Job Value</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">{intelligence.performance.efficiency}%</p>
                <p className="text-xs text-muted-foreground">Efficiency</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="opportunities" className="space-y-6 mt-6">
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <h4 className="text-sm font-semibold mb-3">Opportunities</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Potential Revenue</p>
                  <p className="text-2xl font-bold">${Math.round(intelligence.opportunities.potentialRevenue).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Based on {intelligence.opportunities.activeLeads} active leads
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Conversion Rate</p>
                  <p className="text-2xl font-bold">{intelligence.opportunities.conversionRate.toFixed(1)}%</p>
                </div>
              </div>
            </div>

            {/* Recommended Actions */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Recommended Actions</h4>
              <div className="space-y-2">
                {intelligence.opportunities.recommendedActions.map((action, index) => (
                  <div key={index} className="p-3 rounded-lg bg-background/50 border border-border/50 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{action}</p>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {intelligence.insights.length > 0 ? (
              <div className="space-y-2">
                {intelligence.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <Warning className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Not enough data to generate insights</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

