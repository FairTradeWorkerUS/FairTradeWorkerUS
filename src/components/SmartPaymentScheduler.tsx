import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Calendar,
  CurrencyDollar,
  Clock,
  CheckCircle,
  Warning,
  Sparkle,
  ArrowRight,
  CalendarBlank,
  Wallet,
  TrendUp,
  ChartLine
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface SmartPaymentSchedulerProps {
  userId?: string;
  jobId?: string;
  autoSchedule?: boolean;
}

interface PaymentSchedule {
  id: string;
  jobId: string;
  jobTitle: string;
  amount: number;
  dueDate: Date;
  status: 'pending' | 'scheduled' | 'completed' | 'overdue';
  type: 'milestone' | 'final' | 'deposit' | 'draw';
  priority: 'high' | 'medium' | 'low';
  recommendedDate?: Date;
  flexibility: number; // days
}

interface PaymentScheduleAnalysis {
  schedules: PaymentSchedule[];
  totalAmount: number;
  upcomingPayments: PaymentSchedule[];
  overduePayments: PaymentSchedule[];
  cashFlow: {
    next7Days: number;
    next30Days: number;
    next90Days: number;
  };
  recommendations: string[];
}

export function SmartPaymentScheduler({ 
  userId,
  jobId,
  autoSchedule = false
}: SmartPaymentSchedulerProps) {
  const [analysis, setAnalysis] = useState<PaymentScheduleAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'upcoming' | 'overdue' | 'calendar'>('overview');

  useEffect(() => {
    loadPaymentSchedules();
  }, [userId, jobId]);

  const loadPaymentSchedules = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter jobs
      let jobs: Job[] = allJobs;
      if (userId) {
        jobs = allJobs.filter(j => j.contractorId === userId || j.homeownerId === userId);
      }
      if (jobId) {
        jobs = jobs.filter(j => j.id === jobId);
      }

      const schedules: PaymentSchedule[] = [];
      const now = new Date();
      
      jobs.forEach(job => {
        if (job.status === 'completed' || job.status === 'disputed') return;
        
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return;
        
        const totalValue = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        const jobValue = typeof totalValue === 'number' ? totalValue : 0;
        
        if (jobValue === 0) return;
        
        // Generate payment schedule based on job milestones
        const createdAt = new Date(job.createdAt);
        const dueDate = job.completedAt ? new Date(job.completedAt) : new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        // Create milestone payments
        if (job.status === 'in_progress' || job.status === 'assigned') {
          // Deposit (if applicable)
          schedules.push({
            id: `${job.id}-deposit`,
            jobId: job.id,
            jobTitle: job.title || 'Untitled Job',
            amount: jobValue * 0.2,
            dueDate: createdAt,
            status: createdAt < now ? 'completed' : 'pending',
            type: 'deposit',
            priority: 'high',
            flexibility: 0
          });
          
          // Progress payments (milestones)
          const progressPayments = [
            { percent: 0.3, days: 7 },
            { percent: 0.5, days: 14 },
            { percent: 0.8, days: 21 }
          ];
          
          progressPayments.forEach((payment, index) => {
            const paymentDate = new Date(createdAt.getTime() + payment.days * 24 * 60 * 60 * 1000);
            const isOverdue = paymentDate < now && job.status !== 'completed';
            
            schedules.push({
              id: `${job.id}-milestone-${index}`,
              jobId: job.id,
              jobTitle: job.title || 'Untitled Job',
              amount: jobValue * payment.percent,
              dueDate: paymentDate,
              status: isOverdue ? 'overdue' : paymentDate < now ? 'completed' : 'pending',
              type: 'milestone',
              priority: isOverdue ? 'high' : 'medium',
              recommendedDate: paymentDate,
              flexibility: 3
            });
          });
        }
        
        // Final payment
        if (job.status === 'in_progress' || job.status === 'assigned') {
          const finalAmount = jobValue * 0.2; // Remaining after deposits
          const isOverdue = dueDate < now && job.status !== 'completed';
          
          schedules.push({
            id: `${job.id}-final`,
            jobId: job.id,
            jobTitle: job.title || 'Untitled Job',
            amount: finalAmount,
            dueDate: dueDate,
            status: isOverdue ? 'overdue' : job.status === 'completed' ? 'completed' : 'pending',
            type: 'final',
            priority: isOverdue ? 'high' : 'medium',
            recommendedDate: dueDate,
            flexibility: 7
          });
        }
      });
      
      // Sort by due date
      schedules.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
      
      // Calculate cash flow
      const next7Days = schedules
        .filter(s => {
          const daysDiff = (s.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
          return daysDiff >= 0 && daysDiff <= 7 && s.status !== 'completed';
        })
        .reduce((sum, s) => sum + s.amount, 0);
      
      const next30Days = schedules
        .filter(s => {
          const daysDiff = (s.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
          return daysDiff >= 0 && daysDiff <= 30 && s.status !== 'completed';
        })
        .reduce((sum, s) => sum + s.amount, 0);
      
      const next90Days = schedules
        .filter(s => {
          const daysDiff = (s.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
          return daysDiff >= 0 && daysDiff <= 90 && s.status !== 'completed';
        })
        .reduce((sum, s) => sum + s.amount, 0);
      
      const upcomingPayments = schedules.filter(s => {
        const daysDiff = (s.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return daysDiff >= 0 && daysDiff <= 30 && s.status !== 'completed';
      });
      
      const overduePayments = schedules.filter(s => s.status === 'overdue');
      
      const totalAmount = schedules
        .filter(s => s.status !== 'completed')
        .reduce((sum, s) => sum + s.amount, 0);
      
      // Generate recommendations
      const recommendations: string[] = [];
      
      if (overduePayments.length > 0) {
        recommendations.push(`Take immediate action on ${overduePayments.length} overdue payment(s)`);
      }
      
      if (next7Days > totalAmount * 0.5) {
        recommendations.push('High payment concentration in next 7 days - prepare cash flow');
      }
      
      if (upcomingPayments.length > 10) {
        recommendations.push('Consider consolidating upcoming payments for better cash flow');
      }
      
      if (recommendations.length === 0) {
        recommendations.push('Payment schedule looks healthy');
        recommendations.push('Monitor cash flow weekly');
      }

      setAnalysis({
        schedules,
        totalAmount,
        upcomingPayments,
        overduePayments,
        cashFlow: {
          next7Days,
          next30Days,
          next90Days
        },
        recommendations
      });
    } catch (error) {
      console.error('Failed to load payment schedules:', error);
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

  if (!analysis) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No payment schedule data available</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'overdue': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'scheduled': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      default: return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge className="bg-green-500">Completed</Badge>;
      case 'overdue': return <Badge className="bg-red-500">Overdue</Badge>;
      case 'scheduled': return <Badge className="bg-blue-500">Scheduled</Badge>;
      default: return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    }).format(date);
  };

  const getDaysUntil = (date: Date) => {
    const now = new Date();
    const diff = (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return Math.round(diff);
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" weight="duotone" />
          Smart Payment Scheduler
          <Badge variant="secondary">{analysis.schedules.length} payments</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Cash Flow Overview */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Cash Flow Forecast</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Next 7 Days</p>
              <p className="text-2xl font-bold">${Math.round(analysis.cashFlow.next7Days).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Next 30 Days</p>
              <p className="text-2xl font-bold">${Math.round(analysis.cashFlow.next30Days).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Next 90 Days</p>
              <p className="text-2xl font-bold">${Math.round(analysis.cashFlow.next90Days).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Total Pending</p>
            <p className="text-xl font-bold">${Math.round(analysis.totalAmount).toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Upcoming</p>
            <p className="text-xl font-bold">{analysis.upcomingPayments.length}</p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Overdue</p>
            <p className={`text-xl font-bold ${analysis.overduePayments.length > 0 ? 'text-red-500' : ''}`}>
              {analysis.overduePayments.length}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Completed</p>
            <p className="text-xl font-bold text-green-500">
              {analysis.schedules.filter(s => s.status === 'completed').length}
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="overdue">Overdue</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {analysis.schedules.slice(0, 10).map((schedule, index) => {
              const daysUntil = getDaysUntil(schedule.dueDate);
              const isUpcoming = daysUntil >= 0 && daysUntil <= 7;
              
              return (
                <div key={index} className={`p-4 rounded-lg border-2 ${getStatusColor(schedule.status)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-semibold">{schedule.jobTitle}</h4>
                      <p className="text-xs opacity-75 capitalize">{schedule.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">${Math.round(schedule.amount).toLocaleString()}</p>
                      {getStatusBadge(schedule.status)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <CalendarBlank className="w-4 h-4" />
                      <span>{formatDate(schedule.dueDate)}</span>
                    </div>
                    <span className={daysUntil < 0 ? 'text-red-500' : isUpcoming ? 'text-yellow-500' : ''}>
                      {daysUntil < 0 ? `${Math.abs(daysUntil)} days overdue` : daysUntil === 0 ? 'Due today' : `${daysUntil} days away`}
                    </span>
                  </div>
                </div>
              );
            })}
            
            {analysis.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {analysis.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-4 mt-6">
            {analysis.upcomingPayments.length > 0 ? (
              analysis.upcomingPayments.map((schedule, index) => {
                const daysUntil = getDaysUntil(schedule.dueDate);
                
                return (
                  <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold">{schedule.jobTitle}</h4>
                        <p className="text-xs text-muted-foreground capitalize">{schedule.type}</p>
                      </div>
                      <p className="text-xl font-bold">${Math.round(schedule.amount).toLocaleString()}</p>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <CalendarBlank className="w-4 h-4" />
                        <span>{formatDate(schedule.dueDate)}</span>
                      </div>
                      <Badge variant={daysUntil <= 3 ? 'destructive' : 'secondary'}>
                        {daysUntil} days
                      </Badge>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No upcoming payments</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="overdue" className="space-y-4 mt-6">
            {analysis.overduePayments.length > 0 ? (
              analysis.overduePayments.map((schedule, index) => {
                const daysOverdue = Math.abs(getDaysUntil(schedule.dueDate));
                
                return (
                  <div key={index} className="p-4 rounded-lg bg-red-500/10 border-2 border-red-500/20">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold">{schedule.jobTitle}</h4>
                        <p className="text-xs opacity-75 capitalize">{schedule.type}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-red-500">${Math.round(schedule.amount).toLocaleString()}</p>
                        <Badge className="bg-red-500">Overdue</Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Warning className="w-4 h-4 text-red-500" />
                        <span>Due: {formatDate(schedule.dueDate)}</span>
                      </div>
                      <span className="text-red-500 font-semibold">
                        {daysOverdue} days overdue
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No overdue payments - great job!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="calendar" className="mt-6">
            <div className="text-center text-muted-foreground p-6">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Calendar view coming soon</p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

