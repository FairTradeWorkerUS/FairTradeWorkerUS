// Active Jobs View - Shows all currently active jobs for contractors
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Clock,
  CurrencyDollar,
  MapPin,
  Calendar,
  CheckCircle,
  WarningCircle,
  Timer,
  Users,
  ChatCircle,
  Camera,
  ArrowRight,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress as ProgressBar } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { JobDetails } from './JobDetails';
import type { Job, User } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ActiveJobsViewProps {
  user: User;
}

export function ActiveJobsView({ user }: ActiveJobsViewProps) {
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'scheduled' | 'pending_start'>('all');

  useEffect(() => {
    loadActiveJobs();
  }, [user]);

  const loadActiveJobs = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const myActiveJobs = allJobs.filter(job => {
        if (job.contractorId !== user.id) return false;
        return job.status === 'in_progress' || job.status === 'assigned';
      });
      
      setActiveJobs(myActiveJobs);
    } catch (error) {
      console.error('Failed to load active jobs:', error);
      toast.error('Failed to load active jobs');
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = activeJobs.filter(job => {
    if (filter === 'all') return true;
    if (filter === 'in_progress') return job.status === 'in_progress';
    if (filter === 'scheduled') return job.status === 'assigned';
    if (filter === 'pending_start') return job.status === 'assigned';
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_progress':
        return <Badge className="bg-blue-500">In Progress</Badge>;
      case 'scheduled':
        return <Badge className="bg-yellow-500">Scheduled</Badge>;
      case 'accepted':
        return <Badge className="bg-green-500">Accepted</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getProgressPercentage = (job: Job) => {
    if (!job.milestones || job.milestones.length === 0) return 0;
    const completed = job.milestones.filter(m => m.status === 'completed').length;
    return Math.round((completed / job.milestones.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading active jobs...</p>
        </div>
      </div>
    );
  }

  if (selectedJob) {
    return (
      <JobDetails
        job={selectedJob}
        user={user}
        onClose={() => setSelectedJob(null)}
        onJobUpdated={() => {
          loadActiveJobs();
          setSelectedJob(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Active Jobs</h1>
          <p className="text-muted-foreground mt-1">
            Manage your currently active and scheduled jobs
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {filteredJobs.length} Active
        </Badge>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
        <TabsList>
          <TabsTrigger value="all">All ({activeJobs.length})</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress ({activeJobs.filter(j => j.status === 'in_progress').length})</TabsTrigger>
          <TabsTrigger value="scheduled">Assigned ({activeJobs.filter(j => j.status === 'assigned').length})</TabsTrigger>
          <TabsTrigger value="pending_start">Pending Start ({activeJobs.filter(j => j.status === 'assigned').length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filteredJobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
          <h3 className="text-xl font-semibold mb-2">No Active Jobs</h3>
          <p className="text-muted-foreground mb-6">
            You don't have any active jobs at the moment. Browse available jobs to get started.
          </p>
          <Button onClick={() => window.location.hash = 'jobs'}>
            Browse Jobs
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <Card 
                className="cursor-pointer h-full hover:shadow-lg transition-shadow"
                onClick={() => setSelectedJob(job)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg line-clamp-2">{job.title}</CardTitle>
                    {getStatusBadge(job.status)}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin size={16} />
                    <span>{job.address.city}, {job.address.state}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {job.milestones && job.milestones.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Progress</span>
                        <span className="text-sm text-muted-foreground">{getProgressPercentage(job)}%</span>
                      </div>
                      <ProgressBar value={getProgressPercentage(job)} className="h-2" />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground mb-1">Amount</div>
                      <div className="font-semibold text-lg">
                        ${job.actualCost?.toLocaleString() || job.estimatedCost?.min.toLocaleString() || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1">Timeline</div>
                      <div className="font-semibold">
                        {job.scheduledStart 
                          ? new Date(job.scheduledStart).toLocaleDateString()
                          : 'Not scheduled'}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {job.messages && job.messages.length > 0 && (
                        <div className="flex items-center gap-1">
                          <ChatCircle size={16} />
                          <span>{job.messages.length}</span>
                        </div>
                      )}
                      {job.milestones && job.milestones.some(m => m.photos && m.photos.length > 0) && (
                        <div className="flex items-center gap-1">
                          <Camera size={16} />
                          <span>{job.milestones.reduce((sum, m) => sum + (m.photos?.length || 0), 0)}</span>
                        </div>
                      )}
                    </div>
                    <Button variant="ghost" size="sm">
                      View Details <ArrowRight size={16} className="ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

