import { useState, useEffect, useMemo } from 'react';
import { useKV } from '@/hooks/useKV';
import { Plus, MapPin, Clock, CheckCircle, Users, ChatCircle, UserCircle, Package, Briefcase, Camera, X, Play, VideoCamera, ArrowRight, Heart, ChartLine, CurrencyDollar, Calendar, TrendUp, Star, Scales, FileText, Download, Lightning, ShieldCheck, Brain } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { HomeownerProfileForm } from './HomeownerProfileForm';
import { DashboardInsightsPanel } from './DashboardInsightsPanel';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { ServiceCategoriesShowcase } from './ServiceCategoriesShowcase';
import { ScrollAnimatedSection } from './ScrollAnimatedSection';
import { ActionCard } from './ActionCard';
import { useTheme } from '@/lib/theme/theme-provider';
import { toast } from 'sonner';
import type { User } from '@/lib/types';
// Depth Pack v2.0 - Homeowner Features
import { PredictiveMaintenance } from './Intelligence/PredictiveMaintenance';
import { Reminders } from './Scheduling/Reminders';
import { EmptyState } from './EmptyState';
import { LoadingState, SkeletonLoader } from './EnhancedLoadingState';
import { EnhancedExport } from './EnhancedExport';

interface HomeownerDashboardProps {
  user: User;
  activeSubTab?: string | null;
}

interface MockJob {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: Date;
  estimatedCost: {
    min: number;
    max: number;
  };
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  bids: number;
  messages: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  urgency?: 'normal' | 'urgent' | 'emergency';
}

// Demo jobs for initial display
const demoJobs: MockJob[] = [
  {
    id: 'demo-job-1',
    title: 'Kitchen Remodel - Countertop Replacement',
    description: 'Need to replace kitchen countertops with quartz. Approximately 30 linear feet. Also need new sink installation.',
    status: 'bidding',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    estimatedCost: {
      min: 3500,
      max: 6500,
    },
    address: {
      street: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zip: '94103',
    },
    bids: 3,
    messages: 2,
    videoUrl: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800',
    thumbnailUrl: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800',
    urgency: 'normal',
  },
  {
    id: 'demo-job-2',
    title: 'Bathroom Renovation - Full Remodel',
    description: 'Complete bathroom renovation including new tiles, fixtures, vanity, and shower. Master bathroom, approximately 120 sq ft.',
    status: 'assigned',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    estimatedCost: {
      min: 8500,
      max: 12500,
    },
    address: {
      street: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zip: '94103',
    },
    bids: 5,
    messages: 8,
    videoUrl: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800',
    thumbnailUrl: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800',
    urgency: 'urgent',
  },
  {
    id: 'demo-job-3',
    title: 'Roof Inspection and Repair',
    description: 'Need roof inspection after recent storm. Suspected damage to shingles and possible leak in attic area.',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    estimatedCost: {
      min: 1200,
      max: 3500,
    },
    address: {
      street: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zip: '94103',
    },
    bids: 4,
    messages: 12,
    videoUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
    thumbnailUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
    urgency: 'emergency',
  },
  {
    id: 'demo-job-4',
    title: 'Deck Construction - Backyard',
    description: 'Build new 400 sq ft composite deck with stairs and railing. Need permit assistance and design consultation.',
    status: 'completed',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    estimatedCost: {
      min: 12000,
      max: 18000,
    },
    address: {
      street: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zip: '94103',
    },
    bids: 6,
    messages: 15,
    videoUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800',
    thumbnailUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800',
    urgency: 'normal',
  },
];

export function HomeownerDashboard({ user, activeSubTab }: HomeownerDashboardProps) {
  const [activeTab, setActiveTab] = useState(activeSubTab === 'profile' ? 'profile' : 'my-jobs');
  const [jobs, setJobs] = useKV<MockJob[]>('homeowner-jobs', []);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [favoriteContractors, setFavoriteContractors] = useKV<string[]>('favorite-contractors', []);
  const [selectedJobsForComparison, setSelectedJobsForComparison] = useState<Set<string>>(new Set());
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [showTimelineModal, setShowTimelineModal] = useState(false);
  const [timelineJobId, setTimelineJobId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'cost' | 'status'>('date');

  // Initialize with demo jobs if no jobs exist
  useEffect(() => {
    if (!hasInitialized && (!jobs || jobs.length === 0)) {
      setJobs(demoJobs);
      setHasInitialized(true);
    }
  }, [jobs, hasInitialized, setJobs]);

  useEffect(() => {
    if (activeSubTab) {
      if (activeSubTab === 'profile') setActiveTab('profile');
      else if (activeSubTab === 'my-jobs') setActiveTab('my-jobs');
    }
  }, [activeSubTab]);

  // Enhanced filtering and sorting
  const myJobs = jobs || [];
  const filteredJobs = useMemo(() => {
    let filtered = myJobs;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(j => j.status === filterStatus);
    }
    
    // Sort jobs
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'cost':
          return (b.estimatedCost.max - a.estimatedCost.max);
        case 'status':
          const statusOrder = { 'posted': 1, 'bidding': 2, 'assigned': 3, 'in_progress': 4, 'completed': 5 };
          return (statusOrder[a.status as keyof typeof statusOrder] || 0) - (statusOrder[b.status as keyof typeof statusOrder] || 0);
        case 'date':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
    
    return filtered;
  }, [myJobs, filterStatus, sortBy]);

  const activeJobs = filteredJobs.filter(j => j.status === 'posted' || j.status === 'bidding' || j.status === 'assigned' || j.status === 'in_progress');
  const completedJobs = filteredJobs.filter(j => j.status === 'completed');
  
  // Cost tracking calculations
  const costMetrics = useMemo(() => {
    const totalBudget = myJobs.reduce((sum, j) => sum + (j.estimatedCost.max || 0), 0);
    const totalSpent = completedJobs.reduce((sum, j) => sum + (j.estimatedCost.max || 0), 0);
    const averageJobCost = myJobs.length > 0 ? totalBudget / myJobs.length : 0;
    const costTrend = completedJobs.length >= 2 
      ? completedJobs.slice(-2).reduce((sum, j, idx, arr) => {
          if (idx === arr.length - 1) return sum + j.estimatedCost.max;
          return sum - j.estimatedCost.max;
        }, 0)
      : 0;
    
    return { totalBudget, totalSpent, averageJobCost, costTrend };
  }, [myJobs, completedJobs]);

  // Toggle favorite contractor
  const toggleFavoriteContractor = (contractorId: string) => {
    setFavoriteContractors(prev => {
      const current = prev || [];
      if (current.includes(contractorId)) {
        return current.filter(id => id !== contractorId);
      } else {
        return [...current, contractorId];
      }
    });
    toast.success(`Contractor ${(favoriteContractors || []).includes(contractorId) ? 'removed from' : 'added to'} favorites`);
  };

  // Export cost report
  const exportCostReport = () => {
    const headers = ['Job Title', 'Status', 'Budget Min', 'Budget Max', 'Created Date', 'Bids', 'Location'];
    const rows = myJobs.map(job => [
      job.title,
      job.status,
      job.estimatedCost.min.toString(),
      job.estimatedCost.max.toString(),
      job.createdAt.toLocaleDateString(),
      job.bids.toString(),
      `${job.address.city}, ${job.address.state}`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `homeowner-cost-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Cost report exported');
  };

  const handleCreateJob = (type: 'video' | 'photo' | 'text') => {
    if (type === 'video') {
      setShowNewJobModal(true);
    } else if (type === 'photo') {
      toast.info('Photo job posting coming soon!');
    } else {
      toast.info('Text job posting coming soon!');
    }
  };

  const handleJobCreated = (jobData: { title: string; description: string }) => {
    const newJob: MockJob = {
      id: `job-${Date.now()}`,
      title: jobData.title || 'New Roofing Project',
      description: jobData.description || 'Roofing repair and inspection needed',
      status: 'posted',
      createdAt: new Date(),
      estimatedCost: {
        min: 2500,
        max: 4500,
      },
      address: {
        street: '123 Main St',
        city: 'San Francisco',
        state: 'CA',
        zip: '94103',
      },
      bids: 0,
      messages: 0,
    };

    setJobs((currentJobs) => {
      if (!currentJobs) return [newJob];
      return [...currentJobs, newJob];
    });

    setShowNewJobModal(false);
    toast.success('Job created successfully!');
    setActiveTab('my-jobs');
  };

  const selectedJob = myJobs.find(j => j.id === selectedJobId);

  return (
    <div className="space-y-6">
      {/* Job Status Section - At Very Top */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-2xl grid-cols-2 mb-6">
          <TabsTrigger value="my-jobs">
            <Package className="w-4 h-4 mr-2" />
            Job Status
            <HelpIcon
              content="View all your posted jobs, track their status, review contractor bids, and manage project communications."
              title="My Jobs"
              linkTo="#help"
              variant="tooltip"
              size="sm"
              className="ml-1"
            />
          </TabsTrigger>
          <TabsTrigger value="profile">
            <UserCircle className="w-4 h-4 mr-2" />
            Profile
            <HelpIcon
              content="Manage your personal information, saved payment methods, notification preferences, and account settings."
              title="Profile Settings"
              linkTo="#help"
              variant="tooltip"
              size="sm"
              className="ml-1"
            />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-jobs">
            {myJobs.length === 0 ? (
              <Card className="p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <Clock className="w-20 h-20 text-muted-foreground mx-auto mb-4" weight="duotone" />
                    <h4 className="text-2xl font-semibold mb-2">No Projects Yet</h4>
                    <p className="text-muted-foreground mb-6">
                      Start your first home improvement project. Upload a video and get instant AI-powered estimates from qualified contractors.
                    </p>
                    <Button size="lg" onClick={() => handleCreateJob('video')}>
                      <Plus className="w-5 h-5 mr-2" weight="bold" />
                      Create Your First Project
                    </Button>
                  </div>
                </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredJobs.map((job, index) => {
                  const activeBids = job.bids || 0;
                  const unreadMessages = job.messages || 0;
                  const urgency = job.urgency || 'normal';
                  
                  const getUrgencyColor = (urgency: string) => {
                    switch (urgency) {
                      case 'emergency':
                        return 'bg-red-500';
                      case 'urgent':
                        return 'bg-orange-500';
                      default:
                        return 'bg-blue-500';
                    }
                  };
                  
                  return (
                    <div key={job.id}>
                      <Card 
                        className={`overflow-hidden cursor-pointer hover:shadow-md transition-all ${
                          selectedJobsForComparison.has(job.id) ? 'ring-2 ring-primary' : ''
                        }`}
                        onClick={(e) => {
                          if ((e.target as HTMLElement).closest('input[type="checkbox"]')) {
                            return;
                          }
                          setSelectedJobId(job.id);
                        }}
                      >
                        <div className="absolute top-2 left-2 z-10">
                          <input
                            type="checkbox"
                            checked={selectedJobsForComparison.has(job.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              setSelectedJobsForComparison(prev => {
                                const next = new Set(prev);
                                if (e.target.checked) {
                                  next.add(job.id);
                                } else {
                                  next.delete(job.id);
                                }
                                return next;
                              });
                            }}
                            className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-2 focus:ring-primary"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="absolute top-2 right-2 z-10 flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 bg-background/80 backdrop-blur-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTimelineJobId(job.id);
                              setShowTimelineModal(true);
                            }}
                          >
                            <Calendar className="w-4 h-4" />
                          </Button>
                        </div>
                        {/* Video Thumbnail */}
                        <div className="relative aspect-video bg-muted overflow-hidden">
                          {job.videoUrl || job.thumbnailUrl ? (
                            <>
                              <img
                                src={job.thumbnailUrl || job.videoUrl}
                                alt={job.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                              <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }} />
                              
                              {/* Video badge */}
                              {(job.videoUrl || job.thumbnailUrl) && (
                                <div 
                                  className="absolute z-10 flex items-center gap-1 px-2 text-white"
                                  style={{
                                    top: '8px',
                                    right: '8px',
                                    height: '24px',
                                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                    borderRadius: '4px',
                                    fontSize: '11px'
                                  }}
                                >
                                  <Play className="w-3 h-3" weight="fill" />
                                  <span>Video</span>
                                </div>
                              )}
                              
                              {/* Status badge */}
                              <div className="absolute bottom-2 left-2 right-2">
                                <Badge className={getUrgencyColor(urgency)}>
                                  {job.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                              </div>
                              
                              {/* Text overlay */}
                              <div className="absolute inset-x-0 bottom-0 p-4 pointer-events-none">
                                <div className="grid grid-cols-1 gap-2">
                                  <h3 className="text-lg font-bold text-white truncate drop-shadow-md">
                                    {job.title}
                                  </h3>
                                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/90">
                                    <div className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      <span>{job.address.city}, {job.address.state}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Users className="w-3 h-3" />
                                      <span>{job.bids} bid{job.bids !== 1 ? 's' : ''}</span>
                                    </div>
                                    {unreadMessages > 0 && (
                                      <div className="flex items-center gap-1">
                                        <ChatCircle className="w-3 h-3" />
                                        <span>{unreadMessages}</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right pointer-events-auto">
                                    <p className="text-[11px] text-white/80">Budget</p>
                                    <p className="text-xl font-bold text-white drop-shadow-md">
                                      ${job.estimatedCost.min.toLocaleString()} - ${job.estimatedCost.max.toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'var(--card)' }}>
                              <div className="text-center p-4">
                                <Badge className={getUrgencyColor(urgency)}>
                                  {job.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                                <h3 className="text-lg font-bold mt-4">{job.title}</h3>
                                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Job Info (below video) */}
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              {activeBids > 0 && (
                                <Badge variant="outline" className="bg-accent/10">
                                  {activeBids} new bid{activeBids > 1 ? 's' : ''}
                                </Badge>
                              )}
                              {unreadMessages > 0 && (
                                <Badge variant="outline" className="bg-primary/10">
                                  <ChatCircle className="w-3 h-3 mr-1" weight="fill" />
                                  {unreadMessages}
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{job.address.city}, {job.address.state}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              <span>{job.bids} bid{job.bids !== 1 ? 's' : ''}</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

        </Tabs>

        {/* Welcome Section and Stats - Below Job Status */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h1>
            <p className="text-muted-foreground mt-1">Manage your home improvement projects</p>
          </div>
        </div>

        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 border-2 border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>Active Projects</span>
                </div>
                <HelpIcon
                  content="Projects currently in progress or waiting for contractor bids. Track progress and communicate with contractors."
                  title="Active Projects"
                  linkTo="#help"
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <p className="text-3xl font-bold text-primary font-mono">{activeJobs.length}</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4" />
                  <span>Completed Projects</span>
                </div>
                <HelpIcon
                  content="Successfully completed home improvement projects. View before/after photos and contractor reviews."
                  title="Completed Projects"
                  linkTo="#help"
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <p className="text-3xl font-bold text-secondary font-mono">{completedJobs.length}</p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/20 border-2 border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4 text-purple-600" />
                  <span>Total Jobs</span>
                </div>
                <HelpIcon
                  content="Total number of jobs you've posted on the platform, including active, completed, and cancelled projects."
                  title="Total Jobs"
                  linkTo="#help"
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <p className="text-3xl font-bold text-foreground font-mono">{myJobs.length}</p>
            </Card>
          </div>

          {/* Insights Panel */}
          <DashboardInsightsPanel user={user} userRole="homeowner" />
        </div>

        {/* Compact Guide Section - Out of the way, only on profile tab */}
        {activeTab === 'profile' && (
          <div className="mt-8 max-w-2xl">
            <FeatureExplanation
              title="Quick Guide"
              description="Manage all your home improvement projects from start to finish."
              features={[
                "Post jobs and get matched with verified contractors",
                "Review and compare contractor bids side-by-side",
                "Track project progress in real-time",
                "Communicate directly with contractors",
                "Make secure payments with multiple options",
                "Rate and review completed work"
              ]}
              linkTo="#help"
              linkText="View full homeowner guide"
              variant="guide"
            />
          </div>
        )}

      {showNewJobModal && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            <Card className="border-2">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Create Video Job Post</h2>
                    <p className="text-muted-foreground text-sm mt-1">Upload a video to get AI-powered estimates</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setShowNewJobModal(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="space-y-6">
                  <div className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary transition-colors cursor-pointer">
                    <Camera className="w-16 h-16 mx-auto mb-4 text-muted-foreground" weight="duotone" />
                    <h3 className="text-lg font-semibold mb-2">Upload Video</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Record or upload a 30-60 second video showing the work needed
                    </p>
                    <Button size="lg" onClick={() => handleJobCreated({ title: 'Sample Roofing Project', description: 'Need roof inspection and repair' })}>
                      <Camera className="w-5 h-5 mr-2" />
                      Select Video File
                    </Button>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                    <h4 className="font-semibold text-sm">Tips for best results:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                      <li>Show all angles of the work area</li>
                      <li>Narrate what needs to be done</li>
                      <li>Include any existing damage or issues</li>
                      <li>Keep video under 60 seconds</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {selectedJob && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="w-full max-w-4xl">
            <Card className="border-2">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold">{selectedJob.title}</h2>
                      <Badge variant="secondary" className="mt-2">{selectedJob.status.replace('_', ' ')}</Badge>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setSelectedJobId(null)}>
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-2">Description</h3>
                      <p className="text-muted-foreground">{selectedJob.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold mb-2">Location</h3>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>{selectedJob.address.street}</span>
                        </div>
                        <div className="text-muted-foreground ml-6">
                          {selectedJob.address.city}, {selectedJob.address.state} {selectedJob.address.zip}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">Budget Range</h3>
                        <p className="text-2xl font-bold text-accent font-mono">
                          ${selectedJob.estimatedCost.min.toLocaleString()} - ${selectedJob.estimatedCost.max.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-4">Bids Received</h3>
                      {selectedJob.bids === 0 ? (
                        <Card className="p-8 text-center">
                          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-2" weight="duotone" />
                          <p className="text-muted-foreground">No bids yet. Check back soon!</p>
                        </Card>
                      ) : (
                        <p className="text-muted-foreground">{selectedJob.bids} contractor{selectedJob.bids > 1 ? 's have' : ' has'} submitted bids</p>
                      )}
                    </div>
                  </div>
                </div>
            </Card>
          </div>
        </div>
      )}

      {/* Job Comparison Modal */}
      {showComparisonModal && selectedJobsForComparison.size >= 2 && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="w-full max-w-6xl">
            <Card className="border-2">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Scales className="w-6 h-6" />
                    Compare Jobs
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowComparisonModal(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3">Job</th>
                        {Array.from(selectedJobsForComparison).map(jobId => {
                          const job = myJobs.find(j => j.id === jobId);
                          return job ? (
                            <th key={jobId} className="text-left p-3 min-w-[200px]">
                              <div className="font-bold">{job.title}</div>
                              <Badge variant="outline" className="mt-1">{job.status}</Badge>
                            </th>
                          ) : null;
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="p-3 font-semibold">Budget</td>
                        {Array.from(selectedJobsForComparison).map(jobId => {
                          const job = myJobs.find(j => j.id === jobId);
                          return job ? (
                            <td key={jobId} className="p-3">
                              ${job.estimatedCost.min.toLocaleString()} - ${job.estimatedCost.max.toLocaleString()}
                            </td>
                          ) : null;
                        })}
                      </tr>
                      <tr className="border-b">
                        <td className="p-3 font-semibold">Bids Received</td>
                        {Array.from(selectedJobsForComparison).map(jobId => {
                          const job = myJobs.find(j => j.id === jobId);
                          return job ? (
                            <td key={jobId} className="p-3">{job.bids}</td>
                          ) : null;
                        })}
                      </tr>
                      <tr className="border-b">
                        <td className="p-3 font-semibold">Messages</td>
                        {Array.from(selectedJobsForComparison).map(jobId => {
                          const job = myJobs.find(j => j.id === jobId);
                          return job ? (
                            <td key={jobId} className="p-3">{job.messages}</td>
                          ) : null;
                        })}
                      </tr>
                      <tr className="border-b">
                        <td className="p-3 font-semibold">Location</td>
                        {Array.from(selectedJobsForComparison).map(jobId => {
                          const job = myJobs.find(j => j.id === jobId);
                          return job ? (
                            <td key={jobId} className="p-3">
                              {job.address.city}, {job.address.state}
                            </td>
                          ) : null;
                        })}
                      </tr>
                      <tr className="border-b">
                        <td className="p-3 font-semibold">Created</td>
                        {Array.from(selectedJobsForComparison).map(jobId => {
                          const job = myJobs.find(j => j.id === jobId);
                          return job ? (
                            <td key={jobId} className="p-3">
                              {new Date(job.createdAt).toLocaleDateString()}
                            </td>
                          ) : null;
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedJobsForComparison(new Set())}>
                    Clear Selection
                  </Button>
                  <Button onClick={() => setShowComparisonModal(false)}>Close</Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Timeline Visualization Modal */}
      {showTimelineModal && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="w-full max-w-4xl">
            <Card className="border-2">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Calendar className="w-6 h-6" />
                    Project Timeline
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => {
                    setShowTimelineModal(false);
                    setTimelineJobId(null);
                  }}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                <div className="space-y-6">
                  {myJobs.map((job, idx) => (
                    <div key={job.id} className="relative">
                      <div className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-4 h-4 rounded-full border-2 ${
                            job.status === 'completed' ? 'bg-green-500 border-green-500' :
                            job.status === 'in_progress' ? 'bg-blue-500 border-blue-500' :
                            'bg-gray-300 border-gray-300'
                          }`} />
                          {idx < myJobs.length - 1 && (
                            <div className="w-0.5 h-full min-h-[60px] bg-border mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-bold text-lg">{job.title}</h3>
                              <p className="text-sm text-muted-foreground mt-1">
                                {new Date(job.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline">{job.status.replace('_', ' ')}</Badge>
                              <p className="text-sm font-semibold mt-1">
                                ${job.estimatedCost.min.toLocaleString()} - ${job.estimatedCost.max.toLocaleString()}
                              </p>
                            </div>
                          </div>
                          {job.status === 'in_progress' && (
                            <div className="mt-3">
                              <Progress value={65} className="h-2" />
                              <p className="text-xs text-muted-foreground mt-1">Estimated completion: 3 days</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
