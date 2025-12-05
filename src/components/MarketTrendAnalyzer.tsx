import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartLine,
  TrendUp,
  TrendDown,
  ArrowUp,
  ArrowDown,
  Target,
  Sparkle,
  Calendar,
  MapPin
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface MarketTrendAnalyzerProps {
  location?: {
    state?: string;
    city?: string;
  };
  category?: string;
  timeRange?: '30d' | '90d' | '180d' | '1y';
}

interface Trend {
  metric: string;
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
}

interface MarketTrends {
  overall: {
    jobVolume: Trend;
    averageValue: Trend;
    competition: Trend;
    completionRate: Trend;
  };
  categoryTrends: {
    category: string;
    volume: number;
    change: number;
    averageValue: number;
  }[];
  locationTrends: {
    location: string;
    volume: number;
    change: number;
    growth: number;
  }[];
  insights: string[];
  predictions: {
    next30Days: { volume: number; value: number };
    next90Days: { volume: number; value: number };
  };
}

export function MarketTrendAnalyzer({
  location,
  category,
  timeRange = '90d'
}: MarketTrendAnalyzerProps) {
  const [trends, setTrends] = useState<MarketTrends | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'locations' | 'predictions'>('overview');

  useEffect(() => {
    loadTrends();
  }, [location, category, timeRange]);

  const loadTrends = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      // Filter by location and category
      let filteredJobs = allJobs;
      if (location?.state) {
        filteredJobs = filteredJobs.filter(j => j.location?.state === location.state);
      }
      if (location?.city) {
        filteredJobs = filteredJobs.filter(j => j.location?.city === location.city);
      }
      if (category) {
        filteredJobs = filteredJobs.filter(j => j.serviceCategory === category);
      }

      // Calculate time periods
      const days = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : timeRange === '180d' ? 180 : 365;
      const currentPeriod = filteredJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= days / 2;
      });

      const previousPeriod = filteredJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays > days / 2 && diffDays <= days;
      });

      // Calculate trends
      const jobVolumeCurrent = currentPeriod.length;
      const jobVolumePrevious = previousPeriod.length;
      const jobVolumeChange = jobVolumeCurrent - jobVolumePrevious;
      const jobVolumeChangePercent = jobVolumePrevious > 0
        ? (jobVolumeChange / jobVolumePrevious) * 100
        : 0;

      const calculateAverageValue = (jobs: Job[]) => {
        const values = jobs
          .map(j => {
            const cost = j.estimatedCost || j.actualCost;
            if (!cost) return null;
            return typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          })
          .filter((v): v is number => v !== null && typeof v === 'number');
        
        return values.length > 0
          ? values.reduce((sum, v) => sum + v, 0) / values.length
          : 0;
      };

      const avgValueCurrent = calculateAverageValue(currentPeriod);
      const avgValuePrevious = calculateAverageValue(previousPeriod);
      const avgValueChange = avgValueCurrent - avgValuePrevious;
      const avgValueChangePercent = avgValuePrevious > 0
        ? (avgValueChange / avgValuePrevious) * 100
        : 0;

      // Competition (bids per job)
      const jobsWithBidsCurrent = currentPeriod.filter(j => (j.bids || []).length > 0);
      const avgBidsCurrent = jobsWithBidsCurrent.length > 0
        ? jobsWithBidsCurrent.reduce((sum, j) => sum + (j.bids || []).length, 0) / jobsWithBidsCurrent.length
        : 0;

      const jobsWithBidsPrevious = previousPeriod.filter(j => (j.bids || []).length > 0);
      const avgBidsPrevious = jobsWithBidsPrevious.length > 0
        ? jobsWithBidsPrevious.reduce((sum, j) => sum + (j.bids || []).length, 0) / jobsWithBidsPrevious.length
        : 0;

      const competitionChange = avgBidsCurrent - avgBidsPrevious;
      const competitionChangePercent = avgBidsPrevious > 0
        ? (competitionChange / avgBidsPrevious) * 100
        : 0;

      // Completion rate
      const completedCurrent = currentPeriod.filter(j => j.status === 'completed').length;
      const completionRateCurrent = currentPeriod.length > 0
        ? (completedCurrent / currentPeriod.length) * 100
        : 0;

      const completedPrevious = previousPeriod.filter(j => j.status === 'completed').length;
      const completionRatePrevious = previousPeriod.length > 0
        ? (completedPrevious / previousPeriod.length) * 100
        : 0;

      const completionRateChange = completionRateCurrent - completionRatePrevious;

      const getTrend = (change: number): 'up' | 'down' | 'stable' => {
        if (change > 5) return 'up';
        if (change < -5) return 'down';
        return 'stable';
      };

      // Category trends
      const categoryMap = new Map<string, { current: number; previous: number }>();
      
      currentPeriod.forEach(job => {
        const cat = job.serviceCategory || 'Other';
        const current = categoryMap.get(cat) || { current: 0, previous: 0 };
        current.current++;
        categoryMap.set(cat, current);
      });

      previousPeriod.forEach(job => {
        const cat = job.serviceCategory || 'Other';
        const current = categoryMap.get(cat) || { current: 0, previous: 0 };
        current.previous++;
        categoryMap.set(cat, current);
      });

      const categoryTrends = Array.from(categoryMap.entries())
        .map(([cat, data]) => {
          const change = data.current - data.previous;
          const avgValue = calculateAverageValue(
            filteredJobs.filter(j => j.serviceCategory === cat)
          );
          return {
            category: cat,
            volume: data.current,
            change,
            averageValue: avgValue
          };
        })
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 10);

      // Location trends
      const locationMap = new Map<string, { current: number; previous: number }>();
      
      currentPeriod.forEach(job => {
        const loc = job.location?.city || job.location?.state || 'Unknown';
        const current = locationMap.get(loc) || { current: 0, previous: 0 };
        current.current++;
        locationMap.set(loc, current);
      });

      previousPeriod.forEach(job => {
        const loc = job.location?.city || job.location?.state || 'Unknown';
        const current = locationMap.get(loc) || { current: 0, previous: 0 };
        current.previous++;
        locationMap.set(loc, current);
      });

      const locationTrends = Array.from(locationMap.entries())
        .map(([loc, data]) => {
          const change = data.current - data.previous;
          const growth = data.previous > 0 ? (change / data.previous) * 100 : 0;
          return {
            location: loc,
            volume: data.current,
            change,
            growth
          };
        })
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 10);

      // Generate insights
      const insights: string[] = [];

      if (jobVolumeChangePercent > 20) {
        insights.push(`Job volume increased ${jobVolumeChangePercent.toFixed(1)}% - strong market growth`);
      } else if (jobVolumeChangePercent < -20) {
        insights.push(`Job volume decreased ${Math.abs(jobVolumeChangePercent).toFixed(1)}% - market contraction`);
      }

      if (avgValueChangePercent > 10) {
        insights.push(`Average job value increased ${avgValueChangePercent.toFixed(1)}% - higher value opportunities`);
      }

      if (competitionChangePercent > 20) {
        insights.push(`Competition increased ${competitionChangePercent.toFixed(1)}% - more contractors bidding`);
      }

      if (completionRateChange > 10) {
        insights.push(`Completion rate improved ${completionRateChange.toFixed(1)}% - better project outcomes`);
      }

      if (insights.length === 0) {
        insights.push('Market trends are stable');
        insights.push('Monitor for emerging opportunities');
      }

      // Predictions
      const dailyRate = jobVolumeCurrent / (days / 2);
      const next30Days = {
        volume: Math.round(dailyRate * 30),
        value: avgValueCurrent * dailyRate * 30
      };
      const next90Days = {
        volume: Math.round(dailyRate * 90),
        value: avgValueCurrent * dailyRate * 90
      };

      setTrends({
        overall: {
          jobVolume: {
            metric: 'Job Volume',
            current: jobVolumeCurrent,
            previous: jobVolumePrevious,
            change: jobVolumeChange,
            changePercent: jobVolumeChangePercent,
            trend: getTrend(jobVolumeChangePercent)
          },
          averageValue: {
            metric: 'Average Value',
            current: avgValueCurrent,
            previous: avgValuePrevious,
            change: avgValueChange,
            changePercent: avgValueChangePercent,
            trend: getTrend(avgValueChangePercent)
          },
          competition: {
            metric: 'Competition',
            current: avgBidsCurrent,
            previous: avgBidsPrevious,
            change: competitionChange,
            changePercent: competitionChangePercent,
            trend: getTrend(competitionChangePercent)
          },
          completionRate: {
            metric: 'Completion Rate',
            current: completionRateCurrent,
            previous: completionRatePrevious,
            change: completionRateChange,
            changePercent: completionRateChange,
            trend: getTrend(completionRateChange)
          }
        },
        categoryTrends,
        locationTrends,
        insights,
        predictions: {
          next30Days,
          next90Days
        }
      });
    } catch (error) {
      console.error('Failed to load trends:', error);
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

  if (!trends) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartLine className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No trend data available</p>
        </CardContent>
      </Card>
    );
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendUp className="w-5 h-5 text-green-500" />;
      case 'down': return <TrendDown className="w-5 h-5 text-red-500" />;
      default: return <ChartLine className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
          Market Trend Analyzer
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="locations">Locations</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Overall Trends */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.values(trends.overall).map((trend, index) => (
                <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">{trend.metric}</h4>
                    {getTrendIcon(trend.trend)}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">
                        {trend.metric === 'Average Value'
                          ? `$${Math.round(trend.current).toLocaleString()}`
                          : trend.metric === 'Competition'
                          ? trend.current.toFixed(1)
                          : trend.metric === 'Completion Rate'
                          ? `${trend.current.toFixed(1)}%`
                          : trend.current}
                      </span>
                      <span className={`text-sm font-semibold ${getTrendColor(trend.trend)}`}>
                        {trend.changePercent > 0 ? '+' : ''}{trend.changePercent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Previous: {trend.metric === 'Average Value' ? `$${Math.round(trend.previous).toLocaleString()}` : trend.metric === 'Competition' ? trend.previous.toFixed(1) : trend.metric === 'Completion Rate' ? `${trend.previous.toFixed(1)}%` : trend.previous}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Insights */}
            {trends.insights.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Key Insights</h4>
                <ul className="space-y-1">
                  {trends.insights.map((insight, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="categories" className="space-y-4 mt-6">
            {trends.categoryTrends.map((cat, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{cat.category}</h4>
                  <Badge variant={cat.change > 0 ? 'default' : 'secondary'}>
                    {cat.change > 0 ? '+' : ''}{cat.change}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Volume</p>
                    <p className="text-xl font-bold">{cat.volume}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Value</p>
                    <p className="text-xl font-bold">${Math.round(cat.averageValue).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="locations" className="space-y-4 mt-6">
            {trends.locationTrends.map((loc, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <h4 className="font-semibold">{loc.location}</h4>
                  </div>
                  <Badge variant={loc.growth > 0 ? 'default' : 'secondary'}>
                    {loc.growth > 0 ? '+' : ''}{loc.growth.toFixed(1)}%
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Volume</p>
                    <p className="text-xl font-bold">{loc.volume}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Change</p>
                    <p className="text-xl font-bold">{loc.change > 0 ? '+' : ''}{loc.change}</p>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="predictions" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Next 30 Days</h4>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Volume</p>
                    <p className="text-2xl font-bold">{trends.predictions.next30Days.volume}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Value</p>
                    <p className="text-2xl font-bold">${Math.round(trends.predictions.next30Days.value).toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="text-sm font-semibold mb-3">Next 90 Days</h4>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Volume</p>
                    <p className="text-2xl font-bold">{trends.predictions.next90Days.volume}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Value</p>
                    <p className="text-2xl font-bold">${Math.round(trends.predictions.next90Days.value).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
