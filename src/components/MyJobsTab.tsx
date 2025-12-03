// My Jobs Tab - Detailed view for professionals to track their active jobs
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  CurrencyDollar,
  CheckCircle,
  XCircle,
  WarningCircle,
  MapPin,
  Calendar,
  FileText,
  Camera,
  VideoCamera,
  ChatCircle,
  ArrowRight,
  Circle,
  Receipt,
  Timer,
  Building,
  Hammer,
  TrendUp,
  Users,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress as ProgressBar } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { PushableButton } from '@/components/PushableButton';
import { HireSubcontractors } from '@/components/HireSubcontractors';
import type { Job, User } from '@/lib/types';
import { dataStore } from '@/lib/store';

interface PaymentDraw {
  id: string;
  name: string;
  percentage: number;
  amount: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  requirements: string[];
  completedRequirements: string[];
  dueDate: Date;
  paidDate?: Date;
}

interface JobMilestone {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: Date;
  completedDate?: Date;
  photos?: string[];
  notes?: string;
}

interface DetailedJob extends Omit<Job, 'milestones'> {
  paymentDraws?: PaymentDraw[];
  customMilestones?: JobMilestone[];
  progress: number;
  nextPaymentDraw?: PaymentDraw;
  totalPaid: number;
  remainingBalance: number;
}

interface MyJobsTabProps {
  user?: User;
}

export function MyJobsTab({ user }: MyJobsTabProps) {
  const [jobs, setJobs] = useState<DetailedJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<DetailedJob | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'all'>('active');
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    loadJobs();
  }, [user]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      // Filter jobs where current user is the contractor
      const myJobs = allJobs
        .filter(job => {
          // Check if user has bid on and won the job
          const winningBid = job.bids.find(bid => 
            bid.contractorId === user?.id && bid.status === 'accepted'
          );
          return winningBid || job.status === 'in_progress' || job.status === 'completed';
        })
        .map(job => {
          const winningBid = job.bids.find(bid => 
            bid.contractorId === user?.id && bid.status === 'accepted'
          );
          
          // Generate payment draws for larger projects
          const totalAmount = winningBid?.amount || job.estimatedCost?.max || 0;
          const hasPaymentDraws = totalAmount >= 20000;
          
          let paymentDraws: PaymentDraw[] = [];
          if (hasPaymentDraws) {
            paymentDraws = generatePaymentDraws(totalAmount, job);
          }

          // Generate custom milestones
          const customMilestones = generateMilestones(job);

          // Calculate progress
          const completedMilestones = customMilestones.filter(m => m.status === 'completed').length;
          const progress = customMilestones.length > 0 
            ? Math.round((completedMilestones / customMilestones.length) * 100)
            : job.status === 'completed' ? 100 : 0;

          // Calculate payments
          const paidDraws = paymentDraws.filter(d => d.status === 'paid');
          const totalPaid = paidDraws.reduce((sum, draw) => sum + draw.amount, 0);
          const remainingBalance = totalAmount - totalPaid;

          return {
            ...job,
            paymentDraws,
            customMilestones,
            progress,
            nextPaymentDraw: paymentDraws.find(d => d.status === 'pending'),
            totalPaid,
            remainingBalance,
          } as DetailedJob;
        });

      setJobs(myJobs);
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePaymentDraws = (totalAmount: number, job: Job): PaymentDraw[] => {
    const draws: PaymentDraw[] = [];
    
    // Initial deposit (10%)
    draws.push({
      id: 'draw-1',
      name: 'Initial Deposit',
      percentage: 10,
      amount: totalAmount * 0.1,
      status: 'paid',
      requirements: ['Contract signed', 'Insurance verified'],
      completedRequirements: ['Contract signed', 'Insurance verified'],
      dueDate: new Date(job.createdAt),
      paidDate: new Date(job.createdAt),
    });

    // Progress draws (30%, 30%, 20%, 10%)
    const progressDraws = [
      { name: 'Foundation Complete', percentage: 30, requirements: ['Foundation inspection passed', 'Photos submitted'] },
      { name: 'Framing Complete', percentage: 30, requirements: ['Framing inspection passed', 'Photos submitted', 'Materials 50% used'] },
      { name: 'Rough-In Complete', percentage: 20, requirements: ['Electrical rough-in passed', 'Plumbing rough-in passed', 'Photos submitted'] },
      { name: 'Final Payment', percentage: 10, requirements: ['Final inspection passed', 'All photos submitted', 'Cleanup complete', 'Homeowner sign-off'] },
    ];

    progressDraws.forEach((draw, index) => {
      const daysOffset = (index + 1) * 7; // 7 days between draws
      draws.push({
        id: `draw-${index + 2}`,
        name: draw.name,
        percentage: draw.percentage,
        amount: totalAmount * (draw.percentage / 100),
        status: index === 0 ? 'pending' : 'pending',
        requirements: draw.requirements,
        completedRequirements: [],
        dueDate: new Date(Date.now() + daysOffset * 24 * 60 * 60 * 1000),
      });
    });

    return draws;
  };

  const generateMilestones = (job: Job): JobMilestone[] => {
    const milestones: JobMilestone[] = [
      {
        id: 'milestone-1',
        title: 'Project Kickoff',
        description: 'Initial meeting and site preparation',
        status: 'completed',
        dueDate: new Date(job.createdAt),
        completedDate: new Date(job.createdAt),
      },
      {
        id: 'milestone-2',
        title: 'Foundation Work',
        description: 'Foundation inspection and approval',
        status: 'in-progress',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
      {
        id: 'milestone-3',
        title: 'Framing Complete',
        description: 'Structural framing inspection',
        status: 'pending',
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      },
      {
        id: 'milestone-4',
        title: 'Rough-In Complete',
        description: 'Electrical and plumbing rough-in',
        status: 'pending',
        dueDate: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000),
      },
      {
        id: 'milestone-5',
        title: 'Final Inspection',
        description: 'Final walkthrough and sign-off',
        status: 'pending',
        dueDate: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
      },
    ];

    return milestones;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'paid':
      case 'approved':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(date));
  };

  const filteredJobs = jobs.filter(job => {
    if (activeTab === 'active') return job.status !== 'completed';
    if (activeTab === 'completed') return job.status === 'completed';
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ backgroundColor: 'var(--background)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header - Simplified */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
            My Jobs
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your active projects and track progress
          </p>
        </div>

        {/* Stats Cards - Simplified */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Active</p>
                  <p className="text-xl font-bold">{jobs.filter(j => j.status !== 'completed').length}</p>
                </div>
                <Hammer className="w-6 h-6 text-primary" weight="duotone" />
              </div>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Revenue</p>
                  <p className="text-xl font-bold">
                    {formatCurrency(jobs.reduce((sum, j) => sum + j.totalPaid, 0))}
                  </p>
                </div>
                <CurrencyDollar className="w-6 h-6 text-green-500" weight="duotone" />
              </div>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pending</p>
                  <p className="text-xl font-bold">
                    {formatCurrency(jobs.reduce((sum, j) => sum + j.remainingBalance, 0))}
                  </p>
                </div>
                <Receipt className="w-6 h-6 text-yellow-500" weight="duotone" />
              </div>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Progress</p>
                  <p className="text-xl font-bold">
                    {jobs.length > 0 
                      ? Math.round(jobs.reduce((sum, j) => sum + j.progress, 0) / jobs.length)
                      : 0}%
                  </p>
                </div>
                <TrendUp className="w-6 h-6 text-blue-500" weight="duotone" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons - Territory Style */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>View:</span>
            <div className="flex gap-2">
              <PushableButton
                onClick={() => setActiveTab('active')}
                color={activeTab === 'active' ? '#008bf8' : '#f3f4f6'}
                textColor={activeTab === 'active' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                Active ({jobs.filter(j => j.status !== 'completed').length})
              </PushableButton>
              <PushableButton
                onClick={() => setActiveTab('completed')}
                color={activeTab === 'completed' ? '#008bf8' : '#f3f4f6'}
                textColor={activeTab === 'completed' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                Completed ({jobs.filter(j => j.status === 'completed').length})
              </PushableButton>
              <PushableButton
                onClick={() => setActiveTab('all')}
                color={activeTab === 'all' ? '#008bf8' : '#f3f4f6'}
                textColor={activeTab === 'all' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                All ({jobs.length})
              </PushableButton>
            </div>
          </div>
        </div>

        {/* Jobs List */}
        <div className="space-y-6">
          {filteredJobs.length === 0 ? (
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <CardContent className="p-12 text-center">
                <Building className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-bold mb-2">No jobs found</h3>
                <p className="text-muted-foreground">
                  {activeTab === 'active' 
                    ? "You don't have any active jobs at the moment."
                    : activeTab === 'completed'
                    ? "You don't have any completed jobs yet."
                    : "You don't have any jobs yet."}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onClick={() => setSelectedJob(job)}
                formatCurrency={formatCurrency}
                formatDate={formatDate}
                getStatusColor={getStatusColor}
              />
            ))
          )}
        </div>

        {/* Job Detail Modal */}
        <AnimatePresence>
          {selectedJob && (
            <JobDetailModal
              job={selectedJob}
              user={user}
              onClose={() => setSelectedJob(null)}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
              getStatusColor={getStatusColor}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Job Card Component
interface JobCardProps {
  job: DetailedJob;
  onClick: () => void;
  formatCurrency: (amount: number) => string;
  formatDate: (date: Date) => string;
  getStatusColor: (status: string) => string;
}

function JobCard({ job, onClick, formatCurrency, formatDate, getStatusColor }: JobCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileHover={{ scale: 1.005 }}
      transition={{ duration: 0.15 }}
    >
      <Card 
        className="cursor-pointer hover:shadow-lg transition-all"
        style={{ backgroundColor: 'var(--card)' }}
        onClick={onClick}
      >
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{job.address.city}, {job.address.state}</span>
                  </div>
                </div>
                <Badge 
                  className={getStatusColor(job.status)}
                  style={{ color: 'white' }}
                >
                  {job.status}
                </Badge>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Progress</span>
                  <span className="text-sm text-muted-foreground">{job.progress}%</span>
                </div>
                <ProgressBar value={job.progress} className="h-2" />
              </div>

              {/* Payment Info */}
              {job.paymentDraws && job.paymentDraws.length > 0 && (
                <div className="flex items-center gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Paid: </span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(job.totalPaid)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Remaining: </span>
                    <span className="font-semibold">
                      {formatCurrency(job.remainingBalance)}
                    </span>
                  </div>
                  {job.nextPaymentDraw && (
                    <div className="ml-auto">
                      <Badge variant="outline" className="text-xs">
                        Next: {job.nextPaymentDraw.name}
                      </Badge>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <PushableButton
                size="sm"
                color="#008bf8"
                onClick={(e) => {
                  e.stopPropagation();
                  onClick();
                }}
              >
                View Details
                <ArrowRight className="w-4 h-4 ml-2" />
              </PushableButton>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Job Detail Modal Component
interface JobDetailModalProps {
  job: DetailedJob;
  user?: User;
  onClose: () => void;
  formatCurrency: (amount: number) => string;
  formatDate: (date: Date) => string;
  getStatusColor: (status: string) => string;
}

function JobDetailModal({ job, user, onClose, formatCurrency, formatDate, getStatusColor }: JobDetailModalProps) {
  const [activeView, setActiveView] = useState<'timeline' | 'payments' | 'details' | 'hire'>('timeline');
  const totalAmount = job.estimatedCost?.max || job.actualCost || 0;
  const isLargeJob = totalAmount >= 20000;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-background rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: 'var(--card)' }}
      >
        <div className="p-6 border-b flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">{job.title}</h2>
            <p className="text-muted-foreground">
              {job.address.street}, {job.address.city}, {job.address.state}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XCircle className="w-5 h-5" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(90vh-200px)]">
          <div className="p-6">
            <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)}>
              <TabsList className="mb-6">
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                {job.paymentDraws && job.paymentDraws.length > 0 && (
                  <TabsTrigger value="payments">Payment Draws</TabsTrigger>
                )}
                {isLargeJob && user && (
                  <TabsTrigger value="hire">
                    <Users className="w-4 h-4 mr-2" />
                    Hire Subcontractors
                  </TabsTrigger>
                )}
                <TabsTrigger value="details">Details</TabsTrigger>
              </TabsList>

              <TabsContent value="timeline" className="space-y-4">
                {job.customMilestones?.map((milestone, index) => (
                  <motion.div
                    key={milestone.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15, delay: index * 0.05 }}
                  >
                    <Card style={{ backgroundColor: 'var(--background)' }}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getStatusColor(milestone.status)}`}>
                            {milestone.status === 'completed' ? (
                              <CheckCircle className="w-6 h-6 text-white" weight="fill" />
                            ) : milestone.status === 'in-progress' ? (
                              <Circle className="w-6 h-6 text-white" weight="fill" />
                            ) : (
                              <Clock className="w-6 h-6 text-white" weight="fill" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-bold">{milestone.title}</h4>
                              <Badge className={getStatusColor(milestone.status)} style={{ color: 'white' }}>
                                {milestone.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{milestone.description}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>Due: {formatDate(milestone.dueDate)}</span>
                              </div>
                              {milestone.completedDate && (
                                <div className="flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Completed: {formatDate(milestone.completedDate)}</span>
                                </div>
                              )}
                            </div>
                            {milestone.notes && (
                              <div className="mt-2 p-2 rounded bg-muted">
                                <p className="text-xs">{milestone.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </TabsContent>

              {job.paymentDraws && job.paymentDraws.length > 0 && (
                <TabsContent value="payments" className="space-y-4">
                  {job.paymentDraws.map((draw, index) => (
                    <motion.div
                      key={draw.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15, delay: index * 0.05 }}
                    >
                      <Card style={{ backgroundColor: 'var(--background)' }}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="font-bold text-lg mb-1">{draw.name}</h4>
                              <p className="text-2xl font-bold text-primary">
                                {formatCurrency(draw.amount)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {draw.percentage}% of total
                              </p>
                              {/* Platform fee for draws */}
                              {index < 2 && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  + $5 platform fee
                                </p>
                              )}
                              {index === 2 && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  + $20 platform fee
                                </p>
                              )}
                            </div>
                            <Badge className={getStatusColor(draw.status)} style={{ color: 'white' }}>
                              {draw.status}
                            </Badge>
                          </div>

                          {/* Requirements */}
                          <div className="mb-4">
                            <h5 className="font-semibold mb-2 text-sm">Requirements to unlock payment:</h5>
                            <div className="space-y-2">
                              {draw.requirements.map((req, reqIndex) => {
                                const isCompleted = draw.completedRequirements.includes(req);
                                return (
                                  <div
                                    key={reqIndex}
                                    className={`flex items-center gap-2 p-2 rounded ${
                                      isCompleted ? 'bg-green-50 dark:bg-green-950/20' : 'bg-muted'
                                    }`}
                                  >
                                    {isCompleted ? (
                                      <CheckCircle className="w-4 h-4 text-green-600" weight="fill" />
                                    ) : (
                                      <WarningCircle className="w-4 h-4 text-yellow-600" />
                                    )}
                                    <span className={`text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                      {req}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Payment Info */}
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>Due: {formatDate(draw.dueDate)}</span>
                            </div>
                            {draw.paidDate && (
                              <div className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="w-4 h-4" />
                                <span>Paid: {formatDate(draw.paidDate)}</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </TabsContent>
              )}

              {isLargeJob && user && (
                <TabsContent value="hire" className="space-y-4">
                  <HireSubcontractors 
                    user={user} 
                    parentJob={{
                      ...job,
                      milestones: (job.customMilestones || []).map(m => ({
                        id: m.id,
                        jobId: job.id,
                        title: m.title,
                        description: m.description,
                        status: m.status === 'in-progress' ? 'in_progress' : m.status === 'completed' ? 'completed' : 'pending',
                        amount: 0,
                        photos: m.photos,
                        completedAt: m.completedDate,
                      })),
                    } as Job} 
                  />
                </TabsContent>
              )}

              <TabsContent value="details" className="space-y-4">
                <Card style={{ backgroundColor: 'var(--background)' }}>
                  <CardContent className="p-4">
                    <h4 className="font-bold mb-4">Job Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">Total Budget</p>
                        <p className="font-semibold">
                          {formatCurrency(job.estimatedCost?.max || 0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Status</p>
                        <Badge className={getStatusColor(job.status)} style={{ color: 'white' }}>
                          {job.status}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Created</p>
                        <p className="font-semibold">{formatDate(job.createdAt)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Progress</p>
                        <p className="font-semibold">{job.progress}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {job.description && (
                  <Card style={{ backgroundColor: 'var(--background)' }}>
                    <CardContent className="p-4">
                      <h4 className="font-bold mb-2">Description</h4>
                      <p className="text-sm text-muted-foreground">{job.description}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
      </motion.div>
    </motion.div>
  );
}

