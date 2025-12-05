import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartLine,
  TrendUp,
  TrendDown,
  Calendar,
  Target,
  Sparkle,
  Warning,
  CheckCircle,
  Clock,
  CurrencyDollar,
  Briefcase,
  Users,
  MapPin
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface JobForecastingDashboardProps {
  location?: {
    state?: string;
    city?: string;
    zipCode?: string;
  };
  category?: string;
  timeRange?: '30d' | '90d' | '180d' | '1y';
}

interface JobForecast {
  period: string;
  predictedJobs: number;
  predictedValue: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  factors: string[];
}

interface JobForecastingData {
  historical: {
    last30Days: { jobs: number; value: number };
    last90Days: { jobs: number; value: number };
    last180Days: { jobs: number; value: number };
  };
  forecasts: JobForecast[];
  categoryBreakdown: {
    category: string;
    current: number;
    predicted: number;
    growth: number;
  }[];
  locationInsights: {
    topLocations: { location: string; jobs: number; growth: number }[];
    emergingMarkets: { location: string; potential: number }[];
  };
  recommendations: string[];
}

export function JobForecastingDashboard({
  location,
  category,
  timeRange = '90d'
}: JobForecastingDashboardProps) {
  const [forecastData, setForecastData] = useState<JobForecastingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'forecast' | 'categories' | 'locations' | 'insights'>('overview');

  useEffect(() => {
    loadForecastData();
  }, [location, category, timeRange]);

  const loadForecastData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      
      // Filter jobs by location and category
      let filteredJobs = allJobs;
      if (location?.state) {
        filteredJobs = filteredJobs.filter(j => j.location?.state === location.state);
      }
      if (location?.city) {
        filteredJobs = filteredJobs.filter(j => j.location?.city === location.city);
      }
      if (location?.zipCode) {
        filteredJobs = filteredJobs.filter(j => j.location?.zipCode === location.zipCode);
      }
      if (category) {
        filteredJobs = filteredJobs.filter(j => j.serviceCategory === category);
      }

      // Calculate historical data
      const last30Days = filteredJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      });

      const last90Days = filteredJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 90;
      });

      const last180Days = filteredJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= 180;
      });

      const calculateValue = (jobs: Job[]) => {
        return jobs.reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
      };

      const historical = {
        last30Days: {
          jobs: last30Days.length,
          value: calculateValue(last30Days)
        },
        last90Days: {
          jobs: last90Days.length,
          value: calculateValue(last90Days)
        },
        last180Days: {
          jobs: last180Days.length,
          value: calculateValue(last180Days)
        }
      };

      // Calculate growth rates
      const dailyRate30 = historical.last30Days.jobs / 30;
      const dailyRate90 = historical.last90Days.jobs / 90;
      const growthRate = dailyRate30 > 0 ? ((dailyRate30 - dailyRate90 / 3) / (dailyRate90 / 3)) * 100 : 0;

      // Generate forecasts
      const forecasts: JobForecast[] = [];
      const periods = [
        { name: 'Next 7 Days', days: 7 },
        { name: 'Next 30 Days', days: 30 },
        { name: 'Next 90 Days', days: 90 },
        { name: 'Next 180 Days', days: 180 }
      ];

      periods.forEach(period => {
        const baseJobs = dailyRate30 * period.days;
        const growthFactor = 1 + (growthRate / 100);
        const predictedJobs = Math.round(baseJobs * growthFactor);
        
        const avgJobValue = historical.last30Days.jobs > 0
          ? historical.last30Days.value / historical.last30Days.jobs
          : 5000;
        const predictedValue = predictedJobs * avgJobValue;
        
        // Confidence decreases with time
        const confidence = Math.max(50, 95 - (period.days / 10));
        
        const trend: 'up' | 'down' | 'stable' = growthRate > 5 ? 'up' : growthRate < -5 ? 'down' : 'stable';
        
        const factors: string[] = [];
        if (growthRate > 5) factors.push('Strong growth trend');
        if (historical.last30Days.jobs > historical.last90Days.jobs / 3) factors.push('Accelerating demand');
        if (location) factors.push(`Location-specific trends in ${location.city || location.state || 'selected area'}`);
        if (category) factors.push(`Category-specific demand: ${category}`);

        forecasts.push({
          period: period.name,
          predictedJobs,
          predictedValue,
          confidence,
          trend,
          factors
        });
      });

      // Category breakdown
      const categoryMap = new Map<string, number>();
      filteredJobs.forEach(job => {
        const cat = job.serviceCategory || 'Other';
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
      });

      const categoryBreakdown = Array.from(categoryMap.entries()).map(([cat, count]) => {
        const predicted = Math.round(count * (1 + growthRate / 100));
        return {
          category: cat,
          current: count,
          predicted,
          growth: predicted - count
        };
      }).sort((a, b) => b.current - a.current).slice(0, 10);

      // Location insights
      const locationMap = new Map<string, number>();
      filteredJobs.forEach(job => {
        const loc = job.location?.city || job.location?.state || 'Unknown';
        locationMap.set(loc, (locationMap.get(loc) || 0) + 1);
      });

      const topLocations = Array.from(locationMap.entries())
        .map(([loc, count]) => ({
          location: loc,
          jobs: count,
          growth: Math.round(count * (growthRate / 100))
        }))
        .sort((a, b) => b.jobs - a.jobs)
        .slice(0, 5);

      const emergingMarkets = Array.from(locationMap.entries())
        .filter(([_, count]) => count < 10)
        .map(([loc, count]) => ({
          location: loc,
          potential: Math.round(count * 2)
        }))
        .slice(0, 5);

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (growthRate > 10) {
        recommendations.push('Strong growth detected - consider expanding capacity');
      } else if (growthRate < -5) {
        recommendations.push('Declining trend - review market conditions and adjust strategy');
      }

      if (forecasts[1].predictedJobs > historical.last30Days.jobs * 1.2) {
        recommendations.push(`Expected ${Math.round(((forecasts[1].predictedJobs / historical.last30Days.jobs) - 1) * 100)}% increase in next 30 days - prepare resources`);
      }

      if (topLocations.length > 0 && topLocations[0].growth > 5) {
        recommendations.push(`Focus on ${topLocations[0].location} - highest growth potential`);
      }

      if (categoryBreakdown.length > 0) {
        const topCategory = categoryBreakdown[0];
        if (topCategory.growth > 0) {
          recommendations.push(`Increase focus on ${topCategory.category} - highest demand category`);
        }
      }

      if (recommendations.length === 0) {
        recommendations.push('Market conditions appear stable - maintain current operations');
        recommendations.push('Monitor trends weekly for early indicators');
      }

      setForecastData({
        historical,
        forecasts,
        categoryBreakdown,
        locationInsights: {
          topLocations,
          emergingMarkets
        },
        recommendations
      });
    } catch (error) {
      console.error('Failed to load forecast data:', error);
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

  if (!forecastData) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartLine className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No forecast data available</p>
        </CardContent>
      </Card>
    );
  }

  const overallGrowth = forecastData.forecasts.length > 0
    ? ((forecastData.forecasts[1].predictedJobs - forecastData.historical.last30Days.jobs) / forecastData.historical.last30Days.jobs) * 100
    : 0;

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
          Job Forecasting Dashboard
          <Badge variant={overallGrowth > 10 ? 'default' : overallGrowth < -5 ? 'destructive' : 'secondary'}>
            {overallGrowth > 0 ? '+' : ''}{overallGrowth.toFixed(1)}% growth
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Historical Overview */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Historical Performance</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 30 Days</p>
              <p className="text-2xl font-bold">{forecastData.historical.last30Days.jobs}</p>
              <p className="text-xs text-muted-foreground">
                ${Math.round(forecastData.historical.last30Days.value).toLocaleString()} value
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 90 Days</p>
              <p className="text-2xl font-bold">{forecastData.historical.last90Days.jobs}</p>
              <p className="text-xs text-muted-foreground">
                ${Math.round(forecastData.historical.last90Days.value).toLocaleString()} value
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Last 180 Days</p>
              <p className="text-2xl font-bold">{forecastData.historical.last180Days.jobs}</p>
              <p className="text-xs text-muted-foreground">
                ${Math.round(forecastData.historical.last180Days.value).toLocaleString()} value
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="locations">Locations</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Quick Forecast Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {forecastData.forecasts.slice(0, 2).map((forecast, index) => (
                <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{forecast.period}</h4>
                    {forecast.trend === 'up' ? (
                      <TrendUp className="w-5 h-5 text-green-500" />
                    ) : forecast.trend === 'down' ? (
                      <TrendDown className="w-5 h-5 text-red-500" />
                    ) : (
                      <ChartLine className="w-5 h-5 text-yellow-500" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Predicted Jobs</p>
                      <p className="text-2xl font-bold">{forecast.predictedJobs}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Predicted Value</p>
                      <p className="text-lg font-semibold">${Math.round(forecast.predictedValue).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={forecast.confidence} className="flex-1 h-2" />
                      <span className="text-xs text-muted-foreground">{Math.round(forecast.confidence)}% confidence</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="forecast" className="space-y-4 mt-6">
            {forecastData.forecasts.map((forecast, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{forecast.period}</h4>
                    <p className="text-xs text-muted-foreground">
                      {forecast.trend === 'up' ? 'Growing' : forecast.trend === 'down' ? 'Declining' : 'Stable'} trend
                    </p>
                  </div>
                  <Badge variant={forecast.trend === 'up' ? 'default' : forecast.trend === 'down' ? 'destructive' : 'secondary'}>
                    {Math.round(forecast.confidence)}% confidence
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Jobs</p>
                    <p className="text-2xl font-bold">{forecast.predictedJobs}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Value</p>
                    <p className="text-2xl font-bold">${Math.round(forecast.predictedValue).toLocaleString()}</p>
                  </div>
                </div>
                
                {forecast.factors.length > 0 && (
                  <div className="pt-3 border-t">
                    <p className="text-xs font-medium mb-2">Key Factors:</p>
                    <ul className="space-y-1">
                      {forecast.factors.map((factor, fIndex) => (
                        <li key={fIndex} className="text-xs flex items-start gap-1">
                          <Sparkle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </TabsContent>

          <TabsContent value="categories" className="space-y-4 mt-6">
            {forecastData.categoryBreakdown.map((cat, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{cat.category}</h4>
                  <Badge variant={cat.growth > 0 ? 'default' : 'secondary'}>
                    {cat.growth > 0 ? '+' : ''}{cat.growth}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current</p>
                    <p className="text-xl font-bold">{cat.current}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted</p>
                    <p className="text-xl font-bold">{cat.predicted}</p>
                  </div>
                </div>
                <Progress 
                  value={(cat.predicted / Math.max(...forecastData.categoryBreakdown.map(c => c.predicted), 1)) * 100} 
                  className="h-2 mt-2" 
                />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="locations" className="space-y-4 mt-6">
            <div>
              <h4 className="text-sm font-semibold mb-3">Top Locations</h4>
              {forecastData.locationInsights.topLocations.map((loc, index) => (
                <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="font-semibold">{loc.location}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{loc.jobs} jobs</p>
                      <p className="text-xs text-muted-foreground">
                        {loc.growth > 0 ? '+' : ''}{loc.growth} growth
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div>
              <h4 className="text-sm font-semibold mb-3">Emerging Markets</h4>
              {forecastData.locationInsights.emergingMarkets.map((market, index) => (
                <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold">{market.location}</span>
                    </div>
                    <Badge variant="secondary">{market.potential} potential</Badge>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {forecastData.recommendations.length > 0 ? (
              <div className="space-y-2">
                {forecastData.recommendations.map((rec, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No insights available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

