import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  TrendUp,
  Warning,
  CheckCircle,
  CalendarBlank,
  Timer
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';
import { format, addDays, differenceInDays } from 'date-fns';

interface TimelineEstimatorProps {
  serviceCategory?: string;
  serviceType?: string;
  complexity?: 'simple' | 'standard' | 'complex';
  onTimelineChange?: (timeline: TimelineEstimate) => void;
}

interface TimelineEstimate {
  minDays: number;
  maxDays: number;
  averageDays: number;
  estimatedStart: Date;
  estimatedCompletion: Date;
  confidence: number;
  phases?: TimelinePhase[];
  factors: string[];
}

interface TimelinePhase {
  name: string;
  duration: number;
  description: string;
}

export function TimelineEstimator({
  serviceCategory,
  serviceType,
  complexity = 'standard',
  onTimelineChange
}: TimelineEstimatorProps) {
  const [timeline, setTimeline] = useState<TimelineEstimate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimelineData();
  }, [serviceCategory, serviceType, complexity]);

  const loadTimelineData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter similar jobs
      let similarJobs = allJobs;
      if (serviceCategory) {
        similarJobs = allJobs.filter(job => {
          const jobService = (job as any).serviceSelection;
          return jobService?.categoryId === serviceCategory;
        });
      }

      // Filter completed jobs to get actual completion times
      const completedJobs = similarJobs.filter(j => 
        j.status === 'completed' && 
        j.createdAt && 
        j.completedAt
      );

      if (completedJobs.length > 0) {
        const durations = completedJobs.map(job => {
          const start = new Date(job.createdAt);
          const end = new Date(job.completedAt!);
          return differenceInDays(end, start);
        }).filter(d => d > 0 && d < 365); // Filter out unrealistic durations

        if (durations.length > 0) {
          const minDays = Math.min(...durations);
          const maxDays = Math.max(...durations);
          const averageDays = Math.round(
            durations.reduce((sum, d) => sum + d, 0) / durations.length
          );

          // Apply complexity multiplier
          const complexityMultiplier = complexity === 'simple' ? 0.75 : complexity === 'complex' ? 1.5 : 1;
          const adjustedMin = Math.round(minDays * complexityMultiplier);
          const adjustedMax = Math.round(maxDays * complexityMultiplier);
          const adjustedAvg = Math.round(averageDays * complexityMultiplier);

          const now = new Date();
          const estimatedStart = addDays(now, 3); // Typically 3 days to start
          const estimatedCompletion = addDays(estimatedStart, adjustedAvg);

          const factors: string[] = [];
          factors.push(`Based on ${durations.length} completed projects`);
          if (complexity !== 'standard') {
            factors.push(`${complexity.charAt(0).toUpperCase() + complexity.slice(1)} complexity adjustment`);
          }
          if (durations.length > 10) {
            factors.push('Large sample size for accuracy');
          }

          const phases = getPhases(serviceCategory || serviceType || '', adjustedAvg);

          const newTimeline: TimelineEstimate = {
            minDays: adjustedMin,
            maxDays: adjustedMax,
            averageDays: adjustedAvg,
            estimatedStart,
            estimatedCompletion,
            confidence: Math.min(95, 60 + (durations.length * 3)),
            phases,
            factors
          };

          setTimeline(newTimeline);
          onTimelineChange?.(newTimeline);
        } else {
          setTimeline(getFallbackTimeline(serviceCategory || serviceType || '', complexity));
        }
      } else {
        setTimeline(getFallbackTimeline(serviceCategory || serviceType || '', complexity));
      }
    } catch (error) {
      console.error('Failed to load timeline data:', error);
      setTimeline(getFallbackTimeline(serviceCategory || serviceType || '', complexity));
    } finally {
      setLoading(false);
    }
  };

  const getPhases = (service: string, totalDays: number): TimelinePhase[] => {
    const serviceLower = service.toLowerCase();
    
    if (serviceLower.includes('roof')) {
      return [
        { name: 'Planning & Permits', duration: Math.round(totalDays * 0.2), description: 'Material ordering and permit acquisition' },
        { name: 'Preparation', duration: Math.round(totalDays * 0.1), description: 'Site setup and material delivery' },
        { name: 'Installation', duration: Math.round(totalDays * 0.6), description: 'Roofing work and installation' },
        { name: 'Cleanup & Inspection', duration: Math.round(totalDays * 0.1), description: 'Final cleanup and inspection' }
      ];
    }
    
    if (serviceLower.includes('plumb')) {
      return [
        { name: 'Assessment', duration: Math.round(totalDays * 0.15), description: 'Problem diagnosis and planning' },
        { name: 'Parts & Materials', duration: Math.round(totalDays * 0.1), description: 'Material procurement' },
        { name: 'Repair/Installation', duration: Math.round(totalDays * 0.7), description: 'Actual plumbing work' },
        { name: 'Testing & Final', duration: Math.round(totalDays * 0.05), description: 'System testing and cleanup' }
      ];
    }

    return [
      { name: 'Planning', duration: Math.round(totalDays * 0.2), description: 'Initial planning and preparation' },
      { name: 'Work Phase', duration: Math.round(totalDays * 0.7), description: 'Primary work execution' },
      { name: 'Completion', duration: Math.round(totalDays * 0.1), description: 'Final touches and cleanup' }
    ];
  };

  const getFallbackTimeline = (service: string, complexity: string): TimelineEstimate => {
    const baseDays: Record<string, number> = {
      'roofing': 7,
      'plumbing': 3,
      'electrical': 4,
      'hvac': 5,
      'painting': 5,
      'remodel': 21,
      'repair': 3
    };

    let base = 7; // Default
    const serviceLower = service.toLowerCase();
    for (const [key, value] of Object.entries(baseDays)) {
      if (serviceLower.includes(key)) {
        base = value;
        break;
      }
    }

    const multiplier = complexity === 'simple' ? 0.75 : complexity === 'complex' ? 1.5 : 1;
    const avgDays = Math.round(base * multiplier);

    const now = new Date();
    const estimatedStart = addDays(now, 3);
    const estimatedCompletion = addDays(estimatedStart, avgDays);

    return {
      minDays: Math.round(avgDays * 0.7),
      maxDays: Math.round(avgDays * 1.5),
      averageDays: avgDays,
      estimatedStart,
      estimatedCompletion,
      confidence: 50,
      factors: ['Industry standard estimate'],
      phases: getPhases(service, avgDays)
    };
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

  if (!timeline) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Clock className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Select a service to see timeline estimates</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Timer className="w-5 h-5 text-primary" weight="duotone" />
          Timeline Estimator
          <Badge variant="secondary" className="ml-2">
            {timeline.confidence}% confidence
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Estimated Timeline */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-primary">Estimated Duration</span>
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-3 mb-2">
            <div>
              <p className="text-xs text-muted-foreground">Minimum</p>
              <p className="text-2xl font-bold">{timeline.minDays}</p>
              <p className="text-xs text-muted-foreground">days</p>
            </div>
            <span className="text-muted-foreground">-</span>
            <div>
              <p className="text-xs text-muted-foreground">Maximum</p>
              <p className="text-2xl font-bold">{timeline.maxDays}</p>
              <p className="text-xs text-muted-foreground">days</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-xs text-muted-foreground">Average</p>
              <p className="text-xl font-semibold">{timeline.averageDays}</p>
              <p className="text-xs text-muted-foreground">days</p>
            </div>
          </div>
          <Progress value={timeline.confidence} className="h-2" />
        </div>

        {/* Estimated Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <CalendarBlank className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-medium text-muted-foreground">Estimated Start</span>
            </div>
            <p className="font-semibold">{format(timeline.estimatedStart, 'MMM d, yyyy')}</p>
            <p className="text-xs text-muted-foreground">
              {format(timeline.estimatedStart, 'EEEE')}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium text-muted-foreground">Estimated Completion</span>
            </div>
            <p className="font-semibold">{format(timeline.estimatedCompletion, 'MMM d, yyyy')}</p>
            <p className="text-xs text-muted-foreground">
              {format(timeline.estimatedCompletion, 'EEEE')}
            </p>
          </div>
        </div>

        {/* Timeline Phases */}
        {timeline.phases && timeline.phases.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <TrendUp className="w-4 h-4" />
              Project Phases
            </h4>
            <div className="space-y-3">
              {timeline.phases.map((phase, index) => (
                <div key={index} className="p-3 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{phase.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {phase.duration} day{phase.duration !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{phase.description}</p>
                  <Progress 
                    value={(phase.duration / timeline.averageDays) * 100} 
                    className="h-1.5 mt-2"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Factors */}
        <div>
          <h4 className="text-sm font-semibold mb-2">Estimate Based On</h4>
          <div className="space-y-1">
            {timeline.factors.map((factor, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="w-4 h-4 text-green-500" />
                {factor}
              </div>
            ))}
          </div>
        </div>

        {/* Warning */}
        <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
          <div className="flex items-start gap-2">
            <Warning className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400 mb-1">
                Timeline Disclaimer
              </p>
              <p className="text-xs text-yellow-600 dark:text-yellow-500">
                Actual timelines may vary based on weather, material availability, permit processing times, and project complexity. Always discuss timeline expectations with your contractor.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

