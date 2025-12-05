import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle,
  Circle,
  ArrowRight,
  CalendarBlank,
  Timer
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Job, Milestone } from '@/lib/types';
// Using native Date methods

interface ProjectTimelineVisualizerProps {
  job: Job;
}

interface TimelinePhase {
  id: string;
  name: string;
  status: 'completed' | 'in_progress' | 'upcoming' | 'overdue';
  startDate?: Date;
  endDate?: Date;
  milestone?: Milestone;
  progress: number;
}

const isPast = (date: Date): boolean => {
  return date.getTime() < Date.now();
};

const isFuture = (date: Date): boolean => {
  return date.getTime() > Date.now();
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export function ProjectTimelineVisualizer({ job }: ProjectTimelineVisualizerProps) {
  const [phases, setPhases] = useState<TimelinePhase[]>([]);
  const [currentPhase, setCurrentPhase] = useState<TimelinePhase | null>(null);
  const [overallProgress, setOverallProgress] = useState(0);

  useEffect(() => {
    buildTimeline();
  }, [job]);

  const buildTimeline = () => {
    const timelinePhases: TimelinePhase[] = [];

    // Phase 1: Posted/Accepted
    timelinePhases.push({
      id: 'posted',
      name: 'Job Posted',
      status: isPast(new Date(job.createdAt)) ? 'completed' : 'upcoming',
      startDate: new Date(job.createdAt),
      progress: 100
    });

    // Phase 2: Bidding
    if (job.status === 'bidding' || job.status === 'posted') {
      timelinePhases.push({
        id: 'bidding',
        name: 'Bidding Phase',
        status: job.status === 'bidding' ? 'in_progress' : 'upcoming',
        progress: job.status === 'bidding' ? 50 : 0
      });
    } else {
      timelinePhases.push({
        id: 'bidding',
        name: 'Bidding Phase',
        status: 'completed',
        progress: 100
      });
    }

    // Phase 3: Assigned/In Progress
    if (job.contractorId) {
      const scheduledStart = job.scheduledStart ? new Date(job.scheduledStart) : null;
      const scheduledEnd = job.scheduledEnd ? new Date(job.scheduledEnd) : null;
      
      timelinePhases.push({
        id: 'assigned',
        name: 'Work In Progress',
        status: job.status === 'in_progress' ? 'in_progress' : 
                job.status === 'completed' ? 'completed' : 'upcoming',
        startDate: scheduledStart || undefined,
        endDate: scheduledEnd || undefined,
        progress: job.status === 'in_progress' 
          ? (job.currentProgressPercentage || 0)
          : job.status === 'completed' 
          ? 100 
          : 0
      });
    }

    // Add milestones as phases
    if (job.milestones && job.milestones.length > 0) {
      job.milestones.forEach((milestone, index) => {
        const milestoneCompletedAt = milestone.completedAt ? new Date(milestone.completedAt) : null;
        let status: TimelinePhase['status'] = 'upcoming';
        let progress = 0;

        if (milestone.status === 'completed' || milestoneCompletedAt) {
          status = 'completed';
          progress = 100;
        } else if (milestone.status === 'in_progress') {
          status = 'in_progress';
          progress = 50; // Default progress for in-progress milestones
        } else if (milestone.status === 'pending') {
          status = 'upcoming';
          progress = 0;
        } else {
          status = 'upcoming';
          progress = 0;
        }

        timelinePhases.push({
          id: `milestone-${index}`,
          name: milestone.title || `Milestone ${index + 1}`,
          status,
          startDate: milestoneCompletedAt || undefined,
          milestone,
          progress
        });
      });
    }

    // Phase: Completed
    if (job.status === 'completed') {
      timelinePhases.push({
        id: 'completed',
        name: 'Project Completed',
        status: 'completed',
        startDate: job.completedAt ? new Date(job.completedAt) : undefined,
        progress: 100
      });
    }

    setPhases(timelinePhases);

    // Calculate overall progress
    const totalProgress = timelinePhases.reduce((sum, phase) => sum + phase.progress, 0);
    const avgProgress = timelinePhases.length > 0 ? totalProgress / timelinePhases.length : 0;
    setOverallProgress(avgProgress);

    // Find current phase
    const activePhase = timelinePhases.find(p => p.status === 'in_progress' || p.status === 'overdue');
    setCurrentPhase(activePhase || null);
  };

  const getPhaseColor = (status: TimelinePhase['status']) => {
    switch (status) {
      case 'completed': return 'text-green-500';
      case 'in_progress': return 'text-blue-500';
      case 'overdue': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getPhaseIcon = (status: TimelinePhase['status']) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'in_progress': return Timer;
      case 'overdue': return Clock;
      default: return Circle;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" weight="duotone" />
          Project Timeline
          {currentPhase && (
            <Badge variant="secondary" className="ml-2">
              {currentPhase.name}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm font-semibold">{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </div>

        {/* Timeline Phases */}
        <div className="space-y-4">
          {phases.map((phase, index) => {
            const Icon = getPhaseIcon(phase.status);
            const isLast = index === phases.length - 1;

            return (
              <div key={phase.id} className="relative">
                {/* Timeline Line */}
                {!isLast && (
                  <div className="absolute left-5 top-12 w-0.5 h-full bg-border" />
                )}

                <div className="flex items-start gap-4">
                  {/* Phase Icon */}
                  <div className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    phase.status === 'completed' ? 'bg-green-500 border-green-500' :
                    phase.status === 'in_progress' ? 'bg-blue-500 border-blue-500' :
                    phase.status === 'overdue' ? 'bg-red-500 border-red-500' :
                    'bg-muted border-border'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      phase.status === 'completed' || phase.status === 'in_progress' || phase.status === 'overdue'
                        ? 'text-white'
                        : 'text-muted-foreground'
                    }`} weight={phase.status === 'completed' ? 'fill' : 'regular'} />
                  </div>

                  {/* Phase Content */}
                  <div className="flex-1 pt-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold">{phase.name}</h4>
                      <Badge
                        variant={
                          phase.status === 'completed' ? 'default' :
                          phase.status === 'in_progress' ? 'secondary' :
                          phase.status === 'overdue' ? 'destructive' :
                          'outline'
                        }
                        className="text-xs"
                      >
                        {phase.status.replace('_', ' ').charAt(0).toUpperCase() + phase.status.replace('_', ' ').slice(1)}
                      </Badge>
                    </div>
                    
                    {phase.startDate && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                        <CalendarBlank className="w-3 h-3" />
                        {formatDate(phase.startDate)}
                        {phase.endDate && (
                          <>
                            <ArrowRight className="w-3 h-3" />
                            {formatDate(phase.endDate)}
                          </>
                        )}
                      </div>
                    )}

                    {phase.status === 'in_progress' && phase.progress < 100 && (
                      <div className="mt-2">
                        <Progress value={phase.progress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {Math.round(phase.progress)}% complete
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

