import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartLine,
  TrendUp,
  TrendDown,
  Calendar,
  MapPin,
  Briefcase,
  CurrencyDollar,
  Users,
  Clock,
  Target,
  Lightning,
  Sparkle,
  Warning,
  CheckCircle,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface MarketTrendAnalyzerProps {
  serviceCategory?: string;
  location?: { state?: string; city?: string };
  timeRange?: '30d' | '90d' | '180d' | '1y' | 'all';
}

interface TrendData {
  period: string;
  value: number;
  change: number;
  changePercent: number;
}

interface MarketTrend {
  category: string;
  trends: TrendData[];
  overallTrend: 'rising' | 'falling' | 'stable';
  momentum: 'accelerating' | 'decelerating' | 'steady';
  forecast: {
    next30Days: number;
    next90Days: number;
    confidence: number;
  };
  insights: string[];
}

interface MarketTrends {
  jobVolume: MarketTrend;
  pricing: MarketTrend;
  competition: MarketTrend;
  demand: MarketTrend;
  seasonality: {
    peakMonths: string[];
    slowMonths: string[];
    pattern: string;
  };
}

export function MarketTrendAnalyzer({ 
  serviceCategory, 
  location, 
  timeRange = '90d' 
}: MarketTrendAnalyzerProps) {
  const [trends, setTrends] = useState<MarketTrends | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'volume' | 'pricing' | 'competition' | 'seasonality'>('overview');

  useEffect(() => {
    loadTrendData();
  }, [serviceCategory, location, timeRange]);

  const loadTrendData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      // Filter jobs
      let filteredJobs = allJobs;
      
      if (serviceCategory) {
        filteredJobs = filteredJobs.filter(j => 
          j.categoryId === serviceCategory || j.serviceCategory === serviceCategory
        );
      }
      
      if (location?.state) {
        filteredJobs = filteredJobs.filter(j => j.address.state === location.state);
      }
      
      if (location?.city) {
        filteredJobs = filteredJobs.filter(j => j.address.city === location.city);
      }

      // Calculate time periods based on timeRange
      const periods: string[] = [];
      const periodData: Record<string, { jobs: number; revenue: number; bids: number }> = {};
      
      const daysBack = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : timeRange === '180d' ? 180 : timeRange === '1y' ? 365 : 730;
      const periodSize = timeRange === '30d' ? 7 : timeRange === '90d' ? 14 : timeRange === '180d' ? 30 : 30;
      
      for (let i = daysBack; i > 0; i -= periodSize) {
        const periodStart = new Date(now);
        periodStart.setDate(periodStart.getDate() - i);
        const periodEnd = new Date(periodStart);
        periodEnd.setDate(periodEnd.getDate() + periodSize);
        
        const periodKey = periodStart.toISOString().split('T')[0];
        periods.push(periodKey);
        
        const periodJobs = filteredJobs.filter(j => {
          const jobDate = new Date(j.createdAt);
          return jobDate >= periodStart && jobDate < periodEnd;
        });
        
        const periodRevenue = periodJobs.reduce((sum, job) => {
          const cost = job.estimatedCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
        
        const periodBids = periodJobs.reduce((sum, job) => sum + (job.bids?.length || 0), 0);
        
        periodData[periodKey] = {
          jobs: periodJobs.length,
          revenue: periodRevenue,
          bids: periodBids
        };
      }

      // Calculate job volume trend
      const jobVolumeTrends: TrendData[] = periods.map((period, index) => {
        const current = periodData[period]?.jobs || 0;
        const previous = index > 0 ? (periodData[periods[index - 1]]?.jobs || 0) : current;
        const change = current - previous;
        const changePercent = previous > 0 ? (change / previous) * 100 : 0;
        
        return {
          period,
          value: current,
          change,
          changePercent
        };
      });

      // Calculate pricing trend
      const pricingTrends: TrendData[] = periods.map((period, index) => {
        const currentPeriod = periodData[period];
        const current = currentPeriod?.jobs > 0 ? currentPeriod.revenue / currentPeriod.jobs : 0;
        const previousPeriod = index > 0 ? periodData[periods[index - 1]] : null;
        const previous = previousPeriod && previousPeriod.jobs > 0 ? previousPeriod.revenue / previousPeriod.jobs : current;
        const change = current - previous;
        const changePercent = previous > 0 ? (change / previous) * 100 : 0;
        
        return {
          period,
          value: current,
          change,
          changePercent
        };
      });

      // Calculate competition trend
      const competitionTrends: TrendData[] = periods.map((period, index) => {
        const currentPeriod = periodData[period];
        const current = currentPeriod?.jobs > 0 ? currentPeriod.bids / currentPeriod.jobs : 0;
        const previousPeriod = index > 0 ? periodData[periods[index - 1]] : null;
        const previous = previousPeriod && previousPeriod.jobs > 0 ? previousPeriod.bids / previousPeriod.jobs : current;
        const change = current - previous;
        const changePercent = previous > 0 ? (change / previous) * 100 : 0;
        
        return {
          period,
          value: current,
          change,
          changePercent
        };
      });

      // Determine overall trends
      const getOverallTrend = (trends: TrendData[]): 'rising' | 'falling' | 'stable' => {
        const recent = trends.slice(-3);
        const avgChange = recent.reduce((sum, t) => sum + t.changePercent, 0) / recent.length;
        if (avgChange > 5) return 'rising';
        if (avgChange < -5) return 'falling';
        return 'stable';
      };

      const getMomentum = (trends: TrendData[]): 'accelerating' | 'decelerating' | 'steady' => {
        if (trends.length < 3) return 'steady';
        const recent = trends.slice(-3);
        const older = trends.slice(-6, -3);
        if (older.length === 0) return 'steady';
        
        const recentAvg = recent.reduce((sum, t) => sum + t.changePercent, 0) / recent.length;
        const olderAvg = older.reduce((sum, t) => sum + t.changePercent, 0) / older.length;
        
        if (Math.abs(recentAvg) > Math.abs(olderAvg) * 1.2) return 'accelerating';
        if (Math.abs(recentAvg) < Math.abs(olderAvg) * 0.8) return 'decelerating';
        return 'steady';
      };

      // Generate insights
      const jobVolumeInsights: string[] = [];
      const jobVolumeTrend = getOverallTrend(jobVolumeTrends);
      if (jobVolumeTrend === 'rising') {
        jobVolumeInsights.push('Job volume is increasing - great time to expand capacity');
      } else if (jobVolumeTrend === 'falling') {
        jobVolumeInsights.push('Job volume declining - consider diversifying services');
      }

      const pricingInsights: string[] = [];
      const pricingTrend = getOverallTrend(pricingTrends);
      if (pricingTrend === 'rising') {
        pricingInsights.push('Prices trending upward - premium pricing opportunities');
      } else if (pricingTrend === 'falling') {
        pricingInsights.push('Prices declining - focus on value proposition');
      }

      // Calculate forecasts
      const recentJobVolume = jobVolumeTrends.slice(-3).reduce((sum, t) => sum + t.value, 0) / 3;
      const recentPricing = pricingTrends.slice(-3).reduce((sum, t) => sum + t.value, 0) / 3;
      
      const jobVolumeForecast = {
        next30Days: recentJobVolume * (30 / periodSize),
        next90Days: recentJobVolume * (90 / periodSize),
        confidence: filteredJobs.length >= 50 ? 75 : filteredJobs.length >= 20 ? 60 : 45
      };

      // Seasonality analysis (simplified)
      const monthCounts: Record<number, number> = {};
      filteredJobs.forEach(job => {
        const month = new Date(job.createdAt).getMonth();
        monthCounts[month] = (monthCounts[month] || 0) + 1;
      });
      
      const sortedMonths = Object.entries(monthCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([month]) => {
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          return monthNames[parseInt(month)];
        });

      setTrends({
        jobVolume: {
          category: 'Job Volume',
          trends: jobVolumeTrends,
          overallTrend: jobVolumeTrend,
          momentum: getMomentum(jobVolumeTrends),
          forecast: jobVolumeForecast,
          insights: jobVolumeInsights
        },
        pricing: {
          category: 'Pricing',
          trends: pricingTrends,
          overallTrend: pricingTrend,
          momentum: getMomentum(pricingTrends),
          forecast: {
            next30Days: recentPricing * 1.05,
            next90Days: recentPricing * 1.1,
            confidence: 70
          },
          insights: pricingInsights
        },
        competition: {
          category: 'Competition',
          trends: competitionTrends,
          overallTrend: getOverallTrend(competitionTrends),
          momentum: getMomentum(competitionTrends),
          forecast: {
            next30Days: competitionTrends.slice(-3).reduce((sum, t) => sum + t.value, 0) / 3,
            next90Days: competitionTrends.slice(-3).reduce((sum, t) => sum + t.value, 0) / 3,
            confidence: 65
          },
          insights: []
        },
        demand: {
          category: 'Demand',
          trends: jobVolumeTrends, // Simplified - same as job volume
          overallTrend: jobVolumeTrend,
          momentum: getMomentum(jobVolumeTrends),
          forecast: jobVolumeForecast,
          insights: jobVolumeInsights
        },
        seasonality: {
          peakMonths: sortedMonths.slice(0, 3),
          slowMonths: sortedMonths.slice(-3),
          pattern: sortedMonths.length >= 6 ? 'Seasonal patterns detected' : 'Insufficient data for seasonality'
        }
      });
    } catch (error) {
      console.error('Failed to load trend data:', error);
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

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'rising': return 'text-green-500';
      case 'falling': return 'text-red-500';
      default: return 'text-yellow-500';
    }
  };

  const renderTrend = (trend: MarketTrend, icon: any) => {
    const TrendIcon = trend.overallTrend === 'rising' ? TrendUp : trend.overallTrend === 'falling' ? TrendDown : ChartLine;
    
    return (
      <div className="p-4 rounded-lg bg-background/50 border border-border/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {icon({ className: 'w-5 h-5 text-primary' })}
            <h4 className="font-semibold">{trend.category}</h4>
          </div>
          <div className="flex items-center gap-2">
            <TrendIcon className={`w-4 h-4 ${getTrendColor(trend.overallTrend)}`} />
            <Badge className={getTrendColor(trend.overallTrend)}>
              {trend.overallTrend.charAt(0).toUpperCase() + trend.overallTrend.slice(1)}
            </Badge>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">30-Day Forecast</span>
            <span className="font-semibold">
              {trend.category === 'Pricing' 
                ? `$${Math.round(trend.forecast.next30Days).toLocaleString()}`
                : Math.round(trend.forecast.next30Days)
              }
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">90-Day Forecast</span>
            <span className="font-semibold">
              {trend.category === 'Pricing'
                ? `$${Math.round(trend.forecast.next90Days).toLocaleString()}`
                : Math.round(trend.forecast.next90Days)
              }
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Confidence</span>
            <Badge variant="secondary">{trend.forecast.confidence}%</Badge>
          </div>
        </div>

        {trend.insights.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            {trend.insights.map((insight, index) => (
              <p key={index} className="text-xs text-muted-foreground">{insight}</p>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
            Market Trend Analyzer
          </CardTitle>
          <Select value={timeRange} onValueChange={(v) => {/* Update timeRange */}}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="180d">180 Days</SelectItem>
              <SelectItem value="1y">1 Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="volume">Volume</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="competition">Competition</TabsTrigger>
            <TabsTrigger value="seasonality">Seasonality</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {renderTrend(trends.jobVolume, Briefcase)}
            {renderTrend(trends.pricing, CurrencyDollar)}
            {renderTrend(trends.competition, Users)}
          </TabsContent>

          <TabsContent value="volume" className="mt-6">
            {renderTrend(trends.jobVolume, Briefcase)}
          </TabsContent>

          <TabsContent value="pricing" className="mt-6">
            {renderTrend(trends.pricing, CurrencyDollar)}
          </TabsContent>

          <TabsContent value="competition" className="mt-6">
            {renderTrend(trends.competition, Users)}
          </TabsContent>

          <TabsContent value="seasonality" className="space-y-4 mt-6">
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <h4 className="font-semibold mb-3">Seasonal Patterns</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-2">Peak Months</p>
                  <div className="flex gap-2">
                    {trends.seasonality.peakMonths.map((month, index) => (
                      <Badge key={index} variant="default">{month}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Slow Months</p>
                  <div className="flex gap-2">
                    {trends.seasonality.slowMonths.map((month, index) => (
                      <Badge key={index} variant="secondary">{month}</Badge>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">{trends.seasonality.pattern}</p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

