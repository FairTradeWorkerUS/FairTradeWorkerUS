import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Scales,
  CheckCircle,
  XCircle,
  TrendUp,
  TrendDown,
  Clock,
  CurrencyDollar,
  Star,
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Sparkle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dataStore } from '@/lib/store';
import type { Job, Bid } from '@/lib/types';

interface JobComparisonToolProps {
  jobIds: string[];
  onSelectJob?: (jobId: string) => void;
}

interface ComparisonMetric {
  label: string;
  value: string | number;
  better: 'higher' | 'lower' | 'neutral';
  highlight?: boolean;
}

interface JobComparison {
  jobId: string;
  job: Job;
  metrics: ComparisonMetric[];
  totalScore: number;
  rank: number;
}

export function JobComparisonTool({ jobIds, onSelectJob }: JobComparisonToolProps) {
  const [comparisons, setComparisons] = useState<JobComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'score' | 'budget' | 'timeline' | 'rating'>('score');

  useEffect(() => {
    loadComparisons();
  }, [jobIds]);

  const loadComparisons = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const jobs = allJobs.filter(j => jobIds.includes(j.id));
      
      const jobComparisons: JobComparison[] = jobs.map(job => {
        const cost = job.estimatedCost;
        const avgBudget = cost ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost) : 0;
        const budgetRange = cost && typeof cost === 'object' ? cost.max - cost.min : 0;
        
        // Calculate timeline score
        const daysUntilStart = job.scheduledStart 
          ? Math.max(0, Math.ceil((new Date(job.scheduledStart).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
          : 0;
        const estimatedDays = job.scheduledStart && job.scheduledEnd
          ? Math.ceil((new Date(job.scheduledEnd).getTime() - new Date(job.scheduledStart).getTime()) / (1000 * 60 * 60 * 24))
          : 14;

        // Calculate bid metrics
        const bids = job.bids || [];
        const avgBid = bids.length > 0 
          ? bids.reduce((sum, b) => sum + (b.amount || 0), 0) / bids.length 
          : 0;
        const competitionLevel = bids.length;

        // Calculate contractor rating if assigned
        const contractorRating = (job as any).contractorRating || 0;

        const metrics: ComparisonMetric[] = [
          {
            label: 'Budget Range',
            value: `$${typeof avgBudget === 'number' ? avgBudget.toLocaleString() : 'N/A'}`,
            better: 'neutral',
            highlight: true
          },
          {
            label: 'Competition',
            value: `${competitionLevel} bid${competitionLevel !== 1 ? 's' : ''}`,
            better: competitionLevel > 3 ? 'higher' : 'lower',
          },
          {
            label: 'Days to Start',
            value: daysUntilStart > 0 ? `${daysUntilStart} days` : 'Ready now',
            better: 'lower',
          },
          {
            label: 'Est. Duration',
            value: `${estimatedDays} days`,
            better: 'lower',
          },
          {
            label: 'Bid Range',
            value: bids.length > 0 
              ? `$${Math.min(...bids.map(b => b.amount || 0)).toLocaleString()} - $${Math.max(...bids.map(b => b.amount || 0)).toLocaleString()}`
              : 'No bids yet',
            better: 'neutral',
          }
        ];

        // Calculate total score (0-100)
        let score = 50; // Base score
        
        // Budget competitiveness (lower is better for contractors)
        if (avgBudget > 0) {
          if (avgBudget >= 10000) score += 20;
          else if (avgBudget >= 5000) score += 15;
          else if (avgBudget >= 2000) score += 10;
        }
        
        // Competition level (moderate is good)
        if (competitionLevel >= 2 && competitionLevel <= 5) score += 15;
        else if (competitionLevel > 5) score -= 10;
        
        // Timeline (sooner is better)
        if (daysUntilStart <= 3) score += 15;
        else if (daysUntilStart <= 7) score += 10;
        else if (daysUntilStart > 14) score -= 5;
        
        // Duration (shorter is better)
        if (estimatedDays <= 7) score += 10;
        else if (estimatedDays > 21) score -= 5;
        
        score = Math.max(0, Math.min(100, score));

        return {
          jobId: job.id,
          job,
          metrics,
          totalScore: score,
          rank: 0 // Will be set after sorting
        };
      });

      // Sort by selected criteria
      jobComparisons.sort((a, b) => {
        switch (sortBy) {
          case 'budget':
            const aBudget = a.job.estimatedCost ? (typeof a.job.estimatedCost === 'object' ? (a.job.estimatedCost.min + a.job.estimatedCost.max) / 2 : a.job.estimatedCost) : 0;
            const bBudget = b.job.estimatedCost ? (typeof b.job.estimatedCost === 'object' ? (b.job.estimatedCost.min + b.job.estimatedCost.max) / 2 : b.job.estimatedCost) : 0;
            return bBudget - aBudget;
          case 'timeline':
            const aStart = a.job.scheduledStart ? new Date(a.job.scheduledStart).getTime() : Infinity;
            const bStart = b.job.scheduledStart ? new Date(b.job.scheduledStart).getTime() : Infinity;
            return aStart - bStart;
          case 'rating':
            return (b.job as any).contractorRating - (a.job as any).contractorRating;
          default:
            return b.totalScore - a.totalScore;
        }
      });

      // Assign ranks
      jobComparisons.forEach((comp, index) => {
        comp.rank = index + 1;
      });

      setComparisons(jobComparisons);
    } catch (error) {
      console.error('Failed to load job comparisons:', error);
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

  if (comparisons.length === 0) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Scales className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No jobs to compare</p>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Fair';
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Scales className="w-5 h-5 text-primary" weight="duotone" />
            Job Comparison Tool
            <Badge variant="secondary">{comparisons.length} jobs</Badge>
          </CardTitle>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm px-3 py-1 rounded-lg bg-background border border-border"
          >
            <option value="score">Sort by Score</option>
            <option value="budget">Sort by Budget</option>
            <option value="timeline">Sort by Timeline</option>
            <option value="rating">Sort by Rating</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6">
          {comparisons.map((comp, index) => (
            <motion.div
              key={comp.jobId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border-2 ${
                comp.rank === 1 
                  ? 'border-green-500/50 bg-green-500/5' 
                  : comp.rank === 2
                  ? 'border-blue-500/50 bg-blue-500/5'
                  : 'border-border bg-background/50'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {comp.rank === 1 && (
                      <Badge className="bg-green-500 text-white">
                        <Sparkle className="w-3 h-3 mr-1" />
                        Best Match
                      </Badge>
                    )}
                    {comp.rank === 2 && (
                      <Badge variant="secondary">#2 Choice</Badge>
                    )}
                    <h3 className="font-bold text-lg">{comp.job.title}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {comp.job.address.city}, {comp.job.address.state}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {comp.job.scheduledStart 
                        ? new Date(comp.job.scheduledStart).toLocaleDateString()
                        : 'TBD'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-bold ${getScoreColor(comp.totalScore)}`}>
                    {comp.totalScore}
                  </div>
                  <p className={`text-sm font-medium ${getScoreColor(comp.totalScore)}`}>
                    {getScoreLabel(comp.totalScore)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {comp.metrics.map((metric, mIndex) => (
                  <div key={mIndex} className={`p-3 rounded-lg ${
                    metric.highlight ? 'bg-primary/10 border border-primary/20' : 'bg-background/50'
                  }`}>
                    <p className="text-xs text-muted-foreground mb-1">{metric.label}</p>
                    <p className="font-semibold text-sm">{metric.value}</p>
                  </div>
                ))}
              </div>

              {onSelectJob && (
                <Button
                  onClick={() => onSelectJob(comp.jobId)}
                  className="w-full mt-4"
                  variant={comp.rank === 1 ? 'default' : 'outline'}
                >
                  View Job Details
                </Button>
              )}
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">
                Comparison Tips
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-500">
                Jobs are ranked by overall opportunity score. Consider budget, timeline, competition level, and your availability when making your choice.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

