import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import {
  ChartLine,
  TrendUp,
  TrendDown,
  Star,
  CheckCircle,
  Clock,
  CurrencyDollar,
  Target,
  Medal,
  Warning,
  Lightbulb
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ContractorPerformanceInsightsProps {
  contractorId: string;
}

interface PerformanceMetrics {
  overall: {
    rating: number;
    jobsCompleted: number;
    successRate: number;
    avgResponseTime: number;
    onTimeCompletion: number;
  };
  trends: {
    ratingTrend: number;
    jobsTrend: number;
    revenueTrend: number;
  };
  strengths: string[];
  areasForImprovement: string[];
  recommendations: string[];
}

export function ContractorPerformanceInsights({ contractorId }: ContractorPerformanceInsightsProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [contractor, setContractor] = useState<User | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    loadPerformanceData();
  }, [contractorId]);

  const loadPerformanceData = async () => {
    setLoading(true);
    try {
      const users = await dataStore.getUsers();
      const allJobs = await dataStore.getJobs();
      
      const foundContractor = users.find(u => u.id === contractorId && u.role === 'contractor');
      if (!foundContractor) return;
      
      setContractor(foundContractor);
      
      const contractorJobs = allJobs.filter(j => 
        j.contractorId === contractorId && j.status === 'completed'
      );
      setJobs(contractorJobs);

      // Calculate metrics
      const profile = (foundContractor as any).contractorProfile;
      const rating = profile?.rating || 0;
      const jobsCompleted = contractorJobs.length;
      const successRate = jobsCompleted > 0 ? 100 : 0; // Simplified
      
      const strengths: string[] = [];
      const improvements: string[] = [];
      const recommendations: string[] = [];

      if (rating >= 4.5) {
        strengths.push('Excellent ratings from homeowners');
      } else if (rating >= 4.0) {
        strengths.push('Strong ratings');
      } else {
        improvements.push('Ratings could be improved');
      }

      if (jobsCompleted >= 50) {
        strengths.push('Extensive experience with many completed jobs');
      } else if (jobsCompleted >= 10) {
        strengths.push('Growing portfolio');
      } else {
        improvements.push('Build portfolio with more completed jobs');
      }

      if (jobsCompleted > 0) {
        recommendations.push('Keep maintaining quality standards');
        recommendations.push('Respond to new job opportunities quickly');
      } else {
        recommendations.push('Complete your first job to build your profile');
      }

      setMetrics({
        overall: {
          rating,
          jobsCompleted,
          successRate,
          avgResponseTime: 2.5, // Placeholder
          onTimeCompletion: 95 // Placeholder
        },
        trends: {
          ratingTrend: 0,
          jobsTrend: jobsCompleted > 0 ? 10 : 0,
          revenueTrend: 0
        },
        strengths,
        areasForImprovement: improvements,
        recommendations
      });
    } catch (error) {
      console.error('Failed to load performance data:', error);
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

  if (!metrics || !contractor) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartLine className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No performance data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
          Performance Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-muted-foreground">Rating</span>
            </div>
            <p className="text-2xl font-bold">{metrics.overall.rating.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">out of 5.0</p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs text-muted-foreground">Completed</span>
            </div>
            <p className="text-2xl font-bold">{metrics.overall.jobsCompleted}</p>
            <p className="text-xs text-muted-foreground">jobs</p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-muted-foreground">Success Rate</span>
            </div>
            <p className="text-2xl font-bold">{metrics.overall.successRate}%</p>
            <p className="text-xs text-muted-foreground">completion</p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-purple-500" />
              <span className="text-xs text-muted-foreground">On Time</span>
            </div>
            <p className="text-2xl font-bold">{metrics.overall.onTimeCompletion}%</p>
            <p className="text-xs text-muted-foreground">delivery</p>
          </div>
        </div>

        {/* Strengths */}
        {metrics.strengths.length > 0 && (
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-start gap-2 mb-2">
              <Medal className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <h4 className="text-sm font-semibold text-green-700 dark:text-green-400">
                Strengths
              </h4>
            </div>
            <ul className="space-y-1">
              {metrics.strengths.map((strength, index) => (
                <li key={index} className="text-xs text-green-600 dark:text-green-500 flex items-start gap-2">
                  <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Areas for Improvement */}
        {metrics.areasForImprovement.length > 0 && (
          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <div className="flex items-start gap-2 mb-2">
              <Warning className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <h4 className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                Areas for Improvement
              </h4>
            </div>
            <ul className="space-y-1">
              {metrics.areasForImprovement.map((area, index) => (
                <li key={index} className="text-xs text-yellow-600 dark:text-yellow-500">
                  • {area}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendations */}
        {metrics.recommendations.length > 0 && (
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-start gap-2 mb-2">
              <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                Recommendations
              </h4>
            </div>
            <ul className="space-y-1">
              {metrics.recommendations.map((rec, index) => (
                <li key={index} className="text-xs text-blue-600 dark:text-blue-500">
                  • {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

