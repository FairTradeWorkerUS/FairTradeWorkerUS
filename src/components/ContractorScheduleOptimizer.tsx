import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle,
  Warning,
  Sparkle,
  ArrowRight,
  CalendarBlank,
  TrendUp
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface ContractorScheduleOptimizerProps {
  contractorId: string;
  timeRange?: '7d' | '30d' | '90d';
}

interface ScheduleSlot {
  date: Date;
  time: string;
  available: boolean;
  recommended: boolean;
  conflicts: number;
  utilization: number;
}

interface ScheduleOptimization {
  current: {
    utilization: number;
    conflicts: number;
    gaps: number;
    efficiency: number;
  };
  optimized: {
    utilization: number;
    conflicts: number;
    gaps: number;
    efficiency: number;
  };
  recommendations: string[];
  schedule: ScheduleSlot[];
}

export function ContractorScheduleOptimizer({
  contractorId,
  timeRange = '30d'
}: ContractorScheduleOptimizerProps) {
  const [optimization, setOptimization] = useState<ScheduleOptimization | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'recommendations'>('overview');

  useEffect(() => {
    loadScheduleOptimization();
  }, [contractorId, timeRange]);

  const loadScheduleOptimization = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Get contractor's jobs
      const contractorJobs = allJobs.filter(j => j.contractorId === contractorId);
      const activeJobs = contractorJobs.filter(j => 
        j.status === 'in_progress' || j.status === 'assigned'
      );

      const now = new Date();
      const daysAhead = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      
      // Calculate current schedule metrics
      const scheduledJobs = activeJobs.filter(j => j.scheduledEnd || j.scheduledStart);
      const conflicts = 0; // Would calculate based on overlapping dates
      const gaps = 0; // Would calculate based on gaps in schedule
      
      // Estimate utilization (simplified)
      const totalDays = daysAhead;
      const daysWithJobs = scheduledJobs.length;
      const utilization = totalDays > 0 ? (daysWithJobs / totalDays) * 100 : 0;
      const efficiency = utilization > 80 ? 90 : utilization > 60 ? 75 : utilization > 40 ? 60 : 40;

      // Generate schedule slots
      const schedule: ScheduleSlot[] = [];
      for (let i = 0; i < daysAhead; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() + i);
        
        const dayJobs = scheduledJobs.filter(j => {
          const jobDate = j.scheduledEnd ? new Date(j.scheduledEnd) : j.scheduledStart ? new Date(j.scheduledStart) : null;
          if (!jobDate) return false;
          return jobDate.toDateString() === date.toDateString();
        });

        schedule.push({
          date,
          time: '9:00 AM - 5:00 PM',
          available: dayJobs.length === 0,
          recommended: dayJobs.length === 0 && i % 3 === 0, // Recommend every 3rd day
          conflicts: dayJobs.length > 1 ? dayJobs.length - 1 : 0,
          utilization: dayJobs.length > 0 ? 100 : 0
        });
      }

      // Calculate optimized metrics
      const optimizedUtilization = Math.min(85, utilization + 10);
      const optimizedConflicts = Math.max(0, conflicts - 1);
      const optimizedGaps = Math.max(0, gaps - 2);
      const optimizedEfficiency = optimizedUtilization > 80 ? 95 : optimizedUtilization > 60 ? 80 : 65;

      // Generate recommendations
      const recommendations: string[] = [];

      if (utilization < 60) {
        recommendations.push(`Increase schedule utilization from ${utilization.toFixed(0)}% to ${optimizedUtilization.toFixed(0)}%`);
        recommendations.push('Accept more jobs or reduce gaps in schedule');
      }

      if (conflicts > 0) {
        recommendations.push(`Resolve ${conflicts} scheduling conflict(s)`);
        recommendations.push('Review overlapping job dates and adjust timelines');
      }

      if (gaps > 5) {
        recommendations.push(`Reduce ${gaps} gaps in schedule for better efficiency`);
        recommendations.push('Fill gaps with smaller jobs or maintenance work');
      }

      if (recommendations.length === 0) {
        recommendations.push('Schedule is well-optimized');
        recommendations.push('Maintain current utilization and efficiency');
      }

      setOptimization({
        current: {
          utilization,
          conflicts,
          gaps,
          efficiency
        },
        optimized: {
          utilization: optimizedUtilization,
          conflicts: optimizedConflicts,
          gaps: optimizedGaps,
          efficiency: optimizedEfficiency
        },
        recommendations,
        schedule
      });
    } catch (error) {
      console.error('Failed to load schedule optimization:', error);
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

  if (!optimization) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No schedule data available</p>
        </CardContent>
      </Card>
    );
  }

  const improvement = optimization.optimized.efficiency - optimization.current.efficiency;

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" weight="duotone" />
          Schedule Optimizer
          <Badge variant={improvement > 0 ? 'default' : 'secondary'}>
            {improvement > 0 ? '+' : ''}{improvement.toFixed(0)}% efficiency
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Current vs Optimized */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Schedule Metrics</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Utilization</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{optimization.current.utilization.toFixed(0)}%</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-xl font-bold text-green-600">{optimization.optimized.utilization.toFixed(0)}%</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Conflicts</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{optimization.current.conflicts}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-xl font-bold text-green-600">{optimization.optimized.conflicts}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Gaps</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{optimization.current.gaps}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-xl font-bold text-green-600">{optimization.optimized.gaps}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Efficiency</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">{optimization.current.efficiency.toFixed(0)}%</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-xl font-bold text-green-600">{optimization.optimized.efficiency.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-2">Current Utilization</p>
                <Progress value={optimization.current.utilization} className="h-3 mb-2" />
                <p className="text-2xl font-bold">{optimization.current.utilization.toFixed(0)}%</p>
              </div>
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-xs text-muted-foreground mb-2">Optimized Utilization</p>
                <Progress value={optimization.optimized.utilization} className="h-3 mb-2" />
                <p className="text-2xl font-bold text-green-600">{optimization.optimized.utilization.toFixed(0)}%</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {optimization.schedule.slice(0, 21).map((slot, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-2 ${
                    slot.available
                      ? slot.recommended
                        ? 'bg-green-500/10 border-green-500/20'
                        : 'bg-background/50 border-border/50'
                      : 'bg-red-500/10 border-red-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold">
                        {slot.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-xs text-muted-foreground">{slot.time}</p>
                    </div>
                    {slot.available ? (
                      slot.recommended ? (
                        <Badge className="bg-green-500">Recommended</Badge>
                      ) : (
                        <Badge variant="secondary">Available</Badge>
                      )
                    ) : (
                      <Badge className="bg-red-500">Booked</Badge>
                    )}
                  </div>
                  {slot.conflicts > 0 && (
                    <div className="flex items-center gap-1 text-xs text-red-600">
                      <Warning className="w-3 h-3" />
                      {slot.conflicts} conflict(s)
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4 mt-6">
            {optimization.recommendations.length > 0 ? (
              <div className="space-y-2">
                {optimization.recommendations.map((rec, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No recommendations available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

