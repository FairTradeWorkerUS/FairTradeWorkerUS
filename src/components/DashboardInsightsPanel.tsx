import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Lightbulb,
  Target,
  ChartLine,
  Calendar,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Sparkle,
  ChartBar
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface DashboardInsightsPanelProps {
  user: User;
  userRole: 'homeowner' | 'contractor';
}

interface Insight {
  type: 'trend' | 'recommendation' | 'alert' | 'achievement';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  actionLabel?: string;
  actionUrl?: string;
  icon: React.ReactNode;
  trend?: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
    period: string;
  };
}

export function DashboardInsightsPanel({ user, userRole }: DashboardInsightsPanelProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    loadInsights();
  }, [user, userRole]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      // Load user's jobs
      let userJobs: Job[] = [];
      if (userRole === 'homeowner') {
        userJobs = await dataStore.getJobs().then(jobs =>
          jobs.filter(j => j.homeownerId === user.id)
        );
      } else if (userRole === 'contractor') {
        userJobs = await dataStore.getJobsForContractor(user.id);
      }
      setJobs(userJobs);

      // Generate insights based on data
      const generatedInsights = generateInsights(user, userJobs, userRole);
      setInsights(generatedInsights);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateInsights = (user: User, jobs: Job[], role: string): Insight[] => {
    const insights: Insight[] = [];
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    if (role === 'homeowner') {
      const activeJobs = jobs.filter(j => 
        j.status === 'posted' || j.status === 'bidding' || j.status === 'assigned' || j.status === 'in_progress'
      );
      const completedJobs = jobs.filter(j => j.status === 'completed');
      const recentJobs = jobs.filter(j => new Date(j.createdAt) >= last30Days);

      // Active jobs insight
      if (activeJobs.length > 0) {
        const avgBids = activeJobs.reduce((sum, j) => sum + j.bids.length, 0) / activeJobs.length;
        if (avgBids < 2) {
          insights.push({
            type: 'recommendation',
            title: 'Increase Job Visibility',
            description: `Your active jobs average ${avgBids.toFixed(1)} bids. Consider adjusting your budget or adding more details to attract more contractors.`,
            priority: 'medium',
            icon: <Lightbulb className="w-5 h-5" />,
          });
        }
      }

      // Completion rate trend
      if (completedJobs.length > 0 && jobs.length >= 5) {
        const completionRate = (completedJobs.length / jobs.length) * 100;
        insights.push({
          type: 'trend',
          title: 'Job Completion Rate',
          description: `${completionRate.toFixed(0)}% of your jobs have been completed successfully.`,
          priority: 'low',
          icon: <CheckCircle className="w-5 h-5" />,
          trend: {
            direction: completionRate >= 80 ? 'up' : completionRate >= 50 ? 'stable' : 'down',
            percentage: Math.abs(completionRate - 75),
            period: 'all time'
          }
        });
      }

      // Recent activity
      if (recentJobs.length > 0) {
        insights.push({
          type: 'achievement',
          title: 'Active Project Manager',
          description: `You've posted ${recentJobs.length} job${recentJobs.length !== 1 ? 's' : ''} in the last 30 days. Keep up the momentum!`,
          priority: 'low',
          icon: <Sparkle className="w-5 h-5" />,
        });
      }

      // Budget optimization
      const avgJobValue = jobs.length > 0
        ? jobs.reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0) / jobs.length
        : 0;
      const marketAvg = 8500; // Average market job value
      if (avgJobValue > marketAvg * 1.2) {
        insights.push({
          type: 'recommendation',
          title: 'Budget Optimization Opportunity',
          description: `Your average job budget is ${((avgJobValue / marketAvg - 1) * 100).toFixed(0)}% above market average. Consider reviewing your expectations.`,
          priority: 'medium',
          icon: <Target className="w-5 h-5" />,
        });
      }

    } else if (role === 'contractor') {
      const activeJobs = jobs.filter(j => 
        j.status === 'assigned' || j.status === 'in_progress'
      );
      const completedJobs = jobs.filter(j => j.status === 'completed');
      const pendingJobs = jobs.filter(j => j.status === 'posted' || j.status === 'bidding');

      // Active jobs workload
      if (activeJobs.length >= 5) {
        insights.push({
          type: 'alert',
          title: 'High Workload Alert',
          description: `You currently have ${activeJobs.length} active jobs. Make sure you can maintain quality standards with this workload.`,
          priority: 'high',
          icon: <AlertCircle className="w-5 h-5" />,
        });
      } else if (activeJobs.length === 0 && pendingJobs.length > 0) {
        insights.push({
          type: 'recommendation',
          title: 'Bid on Available Jobs',
          description: `You have ${pendingJobs.length} matching job${pendingJobs.length !== 1 ? 's' : ''} waiting for bids. Submit competitive bids to grow your business.`,
          priority: 'medium',
          icon: <Target className="w-5 h-5" />,
        });
      }

      // Completion trend
      if (completedJobs.length >= 3) {
        const recentCompleted = completedJobs.filter(j => 
          j.completedAt && new Date(j.completedAt) >= last30Days
        ).length;
        insights.push({
          type: 'trend',
          title: 'Recent Completion Rate',
          description: `You've completed ${recentCompleted} job${recentCompleted !== 1 ? 's' : ''} in the last 30 days. ${recentCompleted >= 3 ? 'Excellent productivity!' : 'Keep up the great work!'}`,
          priority: 'low',
          icon: <TrendingUp className="w-5 h-5" />,
          trend: {
            direction: recentCompleted >= 3 ? 'up' : 'stable',
            percentage: (recentCompleted / 3) * 100,
            period: 'last 30 days'
          }
        });
      }

      // Rating optimization
      const profile = user.contractorProfile;
      if (profile && profile.rating < 85 && completedJobs.length >= 5) {
        insights.push({
          type: 'recommendation',
          title: 'Improve Your Rating',
          description: `Your current rating is ${profile.rating}/100. Focus on communication and quality to improve your score and attract more jobs.`,
          priority: 'medium',
          icon: <ChartLine className="w-5 h-5" />,
        });
      }
    }

    // Sort by priority
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return insights.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
  };

  const getInsightColor = (type: string, priority: string) => {
    if (type === 'alert' || priority === 'high') {
      return 'border-red-500/20 bg-red-500/5';
    }
    if (type === 'achievement') {
      return 'border-accent/20 bg-accent/5';
    }
    if (type === 'trend') {
      return 'border-primary/20 bg-primary/5';
    }
    return 'border-yellow-500/20 bg-yellow-500/5';
  };

  const getIconColor = (type: string, priority: string) => {
    if (type === 'alert' || priority === 'high') {
      return 'text-red-500';
    }
    if (type === 'achievement') {
      return 'text-accent';
    }
    if (type === 'trend') {
      return 'text-primary';
    }
    return 'text-yellow-500';
  };

  if (loading) {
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

  if (insights.length === 0) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-8 text-center">
          <ChartBar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <h4 className="text-lg font-semibold mb-2">No Insights Yet</h4>
          <p className="text-sm text-muted-foreground">
            Insights and recommendations will appear here as you use the platform
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkle className="w-5 h-5 text-primary" weight="duotone" />
          Insights & Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.slice(0, 5).map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-lg border ${getInsightColor(insight.type, insight.priority)}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${getIconColor(insight.type, insight.priority)} bg-background/50`}>
                {insight.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="font-semibold text-sm">{insight.title}</h4>
                  <Badge
                    variant={insight.priority === 'high' ? 'destructive' : 'secondary'}
                    className="text-xs"
                  >
                    {insight.priority}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{insight.description}</p>
                {insight.trend && (
                  <div className="flex items-center gap-2 mt-2">
                    {insight.trend.direction === 'up' ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : insight.trend.direction === 'down' ? (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    ) : (
                      <ChartLine className="w-4 h-4 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground">
                      {insight.trend.direction === 'up' ? '+' : insight.trend.direction === 'down' ? '-' : ''}
                      {insight.trend.percentage.toFixed(0)}% {insight.trend.period}
                    </span>
                  </div>
                )}
                {insight.actionLabel && (
                  <div className="mt-3">
                    <button className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                      {insight.actionLabel}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {insights.length > 5 && (
          <p className="text-xs text-center text-muted-foreground pt-2 border-t">
            Showing top 5 of {insights.length} insights
          </p>
        )}
      </CardContent>
    </Card>
  );
}

