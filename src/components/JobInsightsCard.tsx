import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  ChartBar, 
  Users, 
  Clock, 
  CurrencyDollar,
  Info,
  Lightbulb,
  Target
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Job } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';

interface JobInsightsCardProps {
  job: Job;
  allJobs?: Job[];
}

interface MarketInsights {
  averagePrice: number;
  priceComparison: 'above' | 'below' | 'average';
  priceDifference: number;
  priceDifferencePercent: number;
  averageBids: number;
  bidComparison: 'above' | 'below' | 'average';
  competitionLevel: 'low' | 'medium' | 'high';
  similarJobsCount: number;
  averageCompletionTime: number;
  marketTrend: 'rising' | 'falling' | 'stable';
}

export function JobInsightsCard({ job, allJobs }: JobInsightsCardProps) {
  const [insights, setInsights] = useState<MarketInsights | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    calculateInsights();
  }, [job, allJobs]);

  const calculateInsights = async () => {
    setLoading(true);
    try {
      let jobsToAnalyze = allJobs || [];
      if (!jobsToAnalyze.length) {
        jobsToAnalyze = await dataStore.getJobs();
      }

      // Filter similar jobs (same category/type)
      const jobCategoryId = (job as any).categoryId || 
                           (job as any).serviceSelection?.categoryId ||
                           null;
      
      const similarJobs = jobCategoryId
        ? jobsToAnalyze.filter(j => {
            const jCategoryId = (j as any).categoryId || 
                               (j as any).serviceSelection?.categoryId;
            return jCategoryId === jobCategoryId && j.id !== job.id;
          })
        : jobsToAnalyze.filter(j => j.id !== job.id);

      // Calculate average price for similar jobs
      const avgPrice = similarJobs.length > 0
        ? similarJobs.reduce((sum, j) => {
            const cost = j.estimatedCost?.max || j.estimatedCost?.min || 0;
            return sum + cost;
          }, 0) / similarJobs.length
        : (job.estimatedCost?.max || 0);

      const jobPrice = job.estimatedCost?.max || job.estimatedCost?.min || 0;
      const priceDifference = jobPrice - avgPrice;
      const priceDifferencePercent = avgPrice > 0 
        ? (priceDifference / avgPrice) * 100 
        : 0;

      // Calculate average bids
      const avgBids = similarJobs.length > 0
        ? similarJobs.reduce((sum, j) => sum + j.bids.length, 0) / similarJobs.length
        : job.bids.length;

      const bidDifference = job.bids.length - avgBids;
      
      // Competition level
      let competitionLevel: 'low' | 'medium' | 'high' = 'medium';
      if (job.bids.length >= 5) competitionLevel = 'high';
      else if (job.bids.length <= 1) competitionLevel = 'low';

      // Market trend (simplified - would use historical data in production)
      const recentJobs = similarJobs.filter(j => {
        const daysAgo = (Date.now() - new Date(j.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        return daysAgo <= 30;
      });
      
      const olderJobs = similarJobs.filter(j => {
        const daysAgo = (Date.now() - new Date(j.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        return daysAgo > 30 && daysAgo <= 60;
      });

      const recentAvg = recentJobs.length > 0
        ? recentJobs.reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0) / recentJobs.length
        : avgPrice;
      
      const olderAvg = olderJobs.length > 0
        ? olderJobs.reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0) / olderJobs.length
        : avgPrice;

      let marketTrend: 'rising' | 'falling' | 'stable' = 'stable';
      if (recentAvg > olderAvg * 1.1) marketTrend = 'rising';
      else if (recentAvg < olderAvg * 0.9) marketTrend = 'falling';

      setInsights({
        averagePrice: avgPrice,
        priceComparison: priceDifferencePercent > 10 ? 'above' : 
                        priceDifferencePercent < -10 ? 'below' : 'average',
        priceDifference: Math.abs(priceDifference),
        priceDifferencePercent: Math.abs(priceDifferencePercent),
        averageBids: avgBids,
        bidComparison: bidDifference > 1 ? 'above' : bidDifference < -1 ? 'below' : 'average',
        competitionLevel,
        similarJobsCount: similarJobs.length,
        averageCompletionTime: job.laborHours || 0,
        marketTrend
      });
    } catch (error) {
      console.error('Failed to calculate insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !insights) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-3/4 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
          Market Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Price Comparison */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Price vs Market Average</span>
            <Badge 
              variant={
                insights.priceComparison === 'above' ? 'destructive' :
                insights.priceComparison === 'below' ? 'default' : 'secondary'
              }
              className="flex items-center gap-1"
            >
              {insights.priceComparison === 'above' ? (
                <TrendingUp className="w-3 h-3" />
              ) : insights.priceComparison === 'below' ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <Target className="w-3 h-3" />
              )}
              {insights.priceComparison === 'above' ? 'Above' :
               insights.priceComparison === 'below' ? 'Below' : 'Average'} Average
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Your Budget</span>
              <span className="font-semibold">
                {formatCurrency(job.estimatedCost?.max || 0)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Market Average</span>
              <span className="font-semibold">
                {formatCurrency(insights.averagePrice)}
              </span>
            </div>
            {insights.priceDifferencePercent > 5 && (
              <div className="flex justify-between text-xs pt-1">
                <span className="text-muted-foreground">Difference</span>
                <span className={
                  insights.priceComparison === 'above' ? 'text-red-600' :
                  insights.priceComparison === 'below' ? 'text-green-600' : ''
                }>
                  {insights.priceComparison === 'above' ? '+' : '-'}
                  {formatCurrency(insights.priceDifference)} ({insights.priceDifferencePercent.toFixed(1)}%)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Competition Level */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Competition Level</span>
            <Badge 
              variant={
                insights.competitionLevel === 'high' ? 'destructive' :
                insights.competitionLevel === 'medium' ? 'secondary' : 'default'
              }
            >
              {insights.competitionLevel === 'high' ? 'High' :
               insights.competitionLevel === 'medium' ? 'Medium' : 'Low'} Competition
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Current Bids</span>
              <span className="font-semibold">{job.bids.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Average Bids</span>
              <span className="font-semibold">{insights.averageBids.toFixed(1)}</span>
            </div>
            <Progress 
              value={Math.min((job.bids.length / 10) * 100, 100)} 
              className="h-2" 
            />
          </div>
        </div>

        {/* Market Trend */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Market Trend</span>
            <Badge 
              variant={
                insights.marketTrend === 'rising' ? 'destructive' :
                insights.marketTrend === 'falling' ? 'default' : 'secondary'
              }
              className="flex items-center gap-1"
            >
              {insights.marketTrend === 'rising' ? (
                <>
                  <TrendingUp className="w-3 h-3" />
                  Rising
                </>
              ) : insights.marketTrend === 'falling' ? (
                <>
                  <TrendingDown className="w-3 h-3" />
                  Falling
                </>
              ) : (
                <>
                  <ChartBar className="w-3 h-3" />
                  Stable
                </>
              )}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {insights.marketTrend === 'rising' 
              ? 'Prices for similar jobs have been increasing recently.'
              : insights.marketTrend === 'falling'
              ? 'Prices for similar jobs have been decreasing recently.'
              : 'Prices for similar jobs have remained stable.'}
          </p>
        </div>

        {/* Similar Jobs */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Similar Jobs</span>
            <Badge variant="outline">{insights.similarJobsCount} found</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {insights.similarJobsCount > 0
              ? `We found ${insights.similarJobsCount} similar job${insights.similarJobsCount !== 1 ? 's' : ''} in the market.`
              : 'No similar jobs found in the market yet.'}
          </p>
        </div>

        {/* Insights & Tips */}
        {insights.priceComparison === 'above' && (
          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <div className="flex items-start gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" weight="duotone" />
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400 mb-1">
                  Price Tip
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-500">
                  Your budget is above the market average. Consider if you can adjust your expectations or if the job requires premium materials/services.
                </p>
              </div>
            </div>
          </div>
        )}

        {insights.competitionLevel === 'high' && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" weight="duotone" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-1">
                  High Competition
                </p>
                <p className="text-xs text-red-600 dark:text-red-500">
                  This job has attracted significant contractor interest. Stand out with a competitive bid and strong credentials.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

