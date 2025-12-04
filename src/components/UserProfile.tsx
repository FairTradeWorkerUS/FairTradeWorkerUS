import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { 
  User as UserIcon, 
  Star, 
  MapPin, 
  Phone, 
  EnvelopeSimple,
  Certificate,
  Heart,
  ClockCounterClockwise,
  Gear,
  Briefcase,
  CheckCircle,
  Clock,
  TrendingUp,
  Calendar,
  ChartBar,
  Award,
  MessageCircle,
  CurrencyDollar,
  Building,
  Users,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { dataStore } from '@/lib/store';
import type { User, Job } from '@/lib/types';

interface UserProfileProps {
  user: User | null;
}

interface UserStats {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  pendingJobs: number;
  totalSpent: number;
  totalEarned: number;
  averageRating: number;
  totalReviews: number;
  responseTime: number;
  completionRate: number;
  jobsThisMonth: number;
  jobsLastMonth: number;
  favoriteCategories: string[];
  activityTimeline: Array<{
    id: string;
    type: 'job_posted' | 'job_completed' | 'bid_placed' | 'review_given' | 'profile_updated';
    title: string;
    description: string;
    timestamp: Date;
    metadata?: any;
  }>;
}

export function UserProfile({ user }: UserProfileProps) {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      let userJobs: Job[] = [];
      if (user.role === 'homeowner') {
        userJobs = await dataStore.getJobsForHomeowner(user.id);
      } else if (user.role === 'contractor') {
        userJobs = await dataStore.getJobsForContractor(user.id);
      }
      
      setJobs(userJobs);
      
      // Calculate comprehensive statistics
      const completedJobs = userJobs.filter(j => j.status === 'completed');
      const activeJobs = userJobs.filter(j => j.status === 'in_progress' || j.status === 'assigned');
      const pendingJobs = userJobs.filter(j => j.status === 'posted' || j.status === 'bidding');
      
      const totalSpent = userJobs
        .filter(j => user.role === 'homeowner')
        .reduce((sum, j) => sum + (j.actualCost || j.estimatedCost?.max || 0), 0);
      const totalEarned = completedJobs
        .filter(j => user.role === 'contractor')
        .reduce((sum, j) => sum + (j.actualCost || j.estimatedCost?.max || 0), 0);
      
      // Calculate average rating
      const ratings = userJobs
        .filter(j => j.rating)
        .map(j => j.rating!.rating);
      const averageRating = ratings.length > 0 
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length 
        : 0;
      
      // Calculate completion rate
      const completionRate = userJobs.length > 0 
        ? (completedJobs.length / userJobs.length) * 100 
        : 0;
      
      // Jobs this month vs last month
      const now = new Date();
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      
      const jobsThisMonth = userJobs.filter(j => new Date(j.createdAt) >= thisMonthStart).length;
      const jobsLastMonth = userJobs.filter(j => {
        const jobDate = new Date(j.createdAt);
        return jobDate >= lastMonthStart && jobDate <= lastMonthEnd;
      }).length;
      
      // Activity timeline
      const activityTimeline: UserStats['activityTimeline'] = [];
      
      userJobs.forEach(job => {
        activityTimeline.push({
          id: `job-${job.id}`,
          type: user.role === 'homeowner' ? 'job_posted' : 'bid_placed',
          title: user.role === 'homeowner' 
            ? `Posted job: ${job.title}`
            : `Placed bid on: ${job.title}`,
          description: job.description.substring(0, 100) + (job.description.length > 100 ? '...' : ''),
          timestamp: job.createdAt,
          metadata: { jobId: job.id, status: job.status }
        });
        
        if (job.status === 'completed' && job.completedAt) {
          activityTimeline.push({
            id: `completed-${job.id}`,
            type: 'job_completed',
            title: `Completed: ${job.title}`,
            description: `Job completed successfully`,
            timestamp: job.completedAt,
            metadata: { jobId: job.id }
          });
        }
      });
      
      // Sort timeline by timestamp
      activityTimeline.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      
      // Favorite categories (top 3)
      const categoryCounts: Record<string, number> = {};
      userJobs.forEach(job => {
        if (job.categoryId) {
          categoryCounts[job.categoryId] = (categoryCounts[job.categoryId] || 0) + 1;
        }
      });
      const favoriteCategories = Object.entries(categoryCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([cat]) => cat);
      
      setStats({
        totalJobs: userJobs.length,
        activeJobs: activeJobs.length,
        completedJobs: completedJobs.length,
        pendingJobs: pendingJobs.length,
        totalSpent,
        totalEarned,
        averageRating,
        totalReviews: ratings.length,
        responseTime: 0,
        completionRate,
        jobsThisMonth,
        jobsLastMonth,
        favoriteCategories,
        activityTimeline: activityTimeline.slice(0, 10)
      });
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  };

  if (!user) {
    return (
      <div className="glass-card rounded-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-12 text-center border-0 bg-transparent"
        >
          <UserIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-2xl font-bold mb-2">No Profile Found</h2>
          <p className="text-muted-foreground">Please sign in to view your profile</p>
        </motion.div>
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading profile data...</p>
      </div>
    );
  }

  const statCards = user.role === 'homeowner' ? [
    { 
      label: 'Total Jobs', 
      value: stats.totalJobs.toString(), 
      icon: Briefcase, 
      trend: stats.jobsThisMonth - stats.jobsLastMonth,
      subtitle: `${stats.activeJobs} active, ${stats.completedJobs} completed`
    },
    { 
      label: 'Total Spent', 
      value: `$${stats.totalSpent.toLocaleString()}`, 
      icon: CurrencyDollar, 
      trend: null,
      subtitle: 'Across all projects'
    },
    { 
      label: 'Completion Rate', 
      value: `${stats.completionRate.toFixed(0)}%`, 
      icon: CheckCircle, 
      trend: null,
      subtitle: `${stats.completedJobs} of ${stats.totalJobs} jobs`
    },
    { 
      label: 'Avg Rating', 
      value: stats.averageRating > 0 ? stats.averageRating.toFixed(1) : 'N/A', 
      icon: Star, 
      trend: null,
      subtitle: `${stats.totalReviews} reviews`
    },
  ] : [
    { 
      label: 'Total Jobs', 
      value: stats.totalJobs.toString(), 
      icon: Briefcase, 
      trend: stats.jobsThisMonth - stats.jobsLastMonth,
      subtitle: `${stats.activeJobs} active, ${stats.completedJobs} completed`
    },
    { 
      label: 'Total Earned', 
      value: `$${stats.totalEarned.toLocaleString()}`, 
      icon: CurrencyDollar, 
      trend: null,
      subtitle: 'From completed jobs'
    },
    { 
      label: 'Completion Rate', 
      value: `${stats.completionRate.toFixed(0)}%`, 
      icon: CheckCircle, 
      trend: null,
      subtitle: `${stats.completedJobs} of ${stats.totalJobs} jobs`
    },
    { 
      label: 'Avg Rating', 
      value: stats.averageRating > 0 ? stats.averageRating.toFixed(1) : 'N/A', 
      icon: Star, 
      trend: null,
      subtitle: `${stats.totalReviews} reviews`
    },
  ];

  const monthTrend = stats.jobsThisMonth - stats.jobsLastMonth;
  const monthTrendPercent = stats.jobsLastMonth > 0 
    ? ((monthTrend / stats.jobsLastMonth) * 100).toFixed(0)
    : '0';

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="glass-card rounded-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 border-0 bg-transparent"
        >
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <Avatar className="w-32 h-32 border-4 border-primary/20">
                <AvatarFallback className="text-4xl bg-gradient-to-br from-primary to-accent text-white">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-accent rounded-full flex items-center justify-center border-4 border-background">
                <Certificate className="w-5 h-5 text-white" weight="fill" />
              </div>
            </motion.div>

            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{user.name}</h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <EnvelopeSimple className="w-4 h-4" />
                  {user.email}
                </p>
                {user.phone && (
                  <p className="text-muted-foreground flex items-center gap-2 mt-1">
                    <Phone className="w-4 h-4" />
                    {user.phone}
                  </p>
                )}
                {user.contractorProfile?.serviceAreas && user.contractorProfile.serviceAreas.length > 0 && (
                  <p className="text-muted-foreground flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4" />
                    {user.contractorProfile.serviceAreas.slice(0, 3).join(', ')}
                    {user.contractorProfile.serviceAreas.length > 3 && ` +${user.contractorProfile.serviceAreas.length - 3} more`}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="rounded-full">
                  Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </Badge>
                <Badge className="rounded-full bg-accent text-accent-foreground">
                  Verified User
                </Badge>
                {stats.averageRating > 0 && (
                  <Badge variant="outline" className="rounded-full">
                    <Star className="w-3 h-3 mr-1" weight="fill" />
                    {stats.averageRating.toFixed(1)} Rating
                  </Badge>
                )}
                {stats.completionRate >= 90 && (
                  <Badge className="rounded-full bg-green-500">
                    <Award className="w-3 h-3 mr-1" />
                    Top Performer
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <PushableButton onClick={() => {}} size="md" color="#ffffff" className="rounded-full border-2 border-primary text-primary">
                    <Gear className="w-4 h-4 mr-2" />
                    Edit Profile
                  </PushableButton>
                </motion.div>
                {user.role === 'contractor' && (
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <PushableButton onClick={() => {}} size="md" variant="outline" className="rounded-full">
                      <ChartBar className="w-4 h-4 mr-2" />
                      View Analytics
                    </PushableButton>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4 }}
          >
            <Card className="glass-card rounded-3xl p-6 border-0">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-2xl bg-primary/10">
                  <stat.icon className="w-6 h-6 text-primary" weight="duotone" />
                </div>
                {stat.trend !== null && stat.trend !== 0 && (
                  <div className={`flex items-center gap-1 text-sm ${stat.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.trend > 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    <span>{Math.abs(stat.trend)}</span>
                  </div>
                )}
              </div>
              <p className="text-3xl font-bold mb-1">{stat.value}</p>
              <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
              {stat.subtitle && (
                <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
              )}
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Monthly Trend */}
      {monthTrend !== 0 && (
        <Card className="glass-card rounded-3xl p-6 border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Jobs This Month</p>
              <p className="text-2xl font-bold">{stats.jobsThisMonth}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {monthTrend > 0 ? '+' : ''}{monthTrend} from last month ({monthTrendPercent}%)
              </p>
            </div>
            <div className={`p-4 rounded-2xl ${monthTrend > 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
              <TrendingUp className={`w-8 h-8 ${monthTrend > 0 ? 'text-green-600' : 'text-red-600'}`} weight="duotone" />
            </div>
          </div>
        </Card>
      )}

      {/* Tabs for Detailed Views */}
      <Card className="glass-card rounded-3xl border-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start p-2 bg-transparent">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity Timeline</TabsTrigger>
            <TabsTrigger value="jobs">Jobs ({stats.totalJobs})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Completion Rate Progress */}
              <Card className="p-6 border-0 bg-background/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Completion Rate</h3>
                  <span className="text-2xl font-bold">{stats.completionRate.toFixed(0)}%</span>
                </div>
                <Progress value={stats.completionRate} className="h-3" />
                <p className="text-sm text-muted-foreground mt-2">
                  {stats.completedJobs} of {stats.totalJobs} jobs completed
                </p>
              </Card>

              {/* Favorite Categories */}
              {stats.favoriteCategories.length > 0 && (
                <Card className="p-6 border-0 bg-background/50">
                  <h3 className="font-semibold mb-4">Favorite Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {stats.favoriteCategories.map((cat, idx) => (
                      <Badge key={idx} variant="secondary" className="rounded-full">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="mt-6">
            <div className="space-y-4">
              {stats.activityTimeline.length > 0 ? (
                stats.activityTimeline.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-background/50 hover:bg-background/80 transition-colors"
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      activity.type === 'job_completed' ? 'bg-green-500/10' :
                      activity.type === 'job_posted' ? 'bg-blue-500/10' :
                      activity.type === 'bid_placed' ? 'bg-purple-500/10' :
                      'bg-primary/10'
                    }`}>
                      {activity.type === 'job_completed' ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : activity.type === 'job_posted' ? (
                        <Briefcase className="w-6 h-6 text-blue-600" />
                      ) : activity.type === 'bid_placed' ? (
                        <CurrencyDollar className="w-6 h-6 text-purple-600" />
                      ) : (
                        <ClockCounterClockwise className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{activity.title}</p>
                      <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">{formatDate(activity.timestamp)}</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <ClockCounterClockwise className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No activity yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="jobs" className="mt-6">
            <div className="space-y-4">
              {jobs.length > 0 ? (
                jobs.map((job) => (
                  <Card key={job.id} className="p-6 border-0 bg-background/50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{job.title}</h3>
                          <Badge variant={job.status === 'completed' ? 'default' : 'secondary'}>
                            {job.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{job.description.substring(0, 150)}...</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {job.address.city}, {job.address.state}
                          </span>
                          <span className="flex items-center gap-1">
                            <CurrencyDollar className="w-3 h-3" />
                            ${job.estimatedCost?.max?.toLocaleString() || 'N/A'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(job.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No jobs yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 border-0 bg-background/50">
                <h3 className="font-semibold mb-4">Performance Metrics</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Completion Rate</span>
                      <span className="text-sm font-semibold">{stats.completionRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={stats.completionRate} className="h-2" />
                  </div>
                  {stats.averageRating > 0 && (
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Average Rating</span>
                        <span className="text-sm font-semibold">{stats.averageRating.toFixed(1)} / 5.0</span>
                      </div>
                      <Progress value={(stats.averageRating / 5) * 100} className="h-2" />
                    </div>
                  )}
                </div>
              </Card>

              <Card className="p-6 border-0 bg-background/50">
                <h3 className="font-semibold mb-4">Job Distribution</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Completed</span>
                    <span className="font-semibold">{stats.completedJobs}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Active</span>
                    <span className="font-semibold">{stats.activeJobs}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Pending</span>
                    <span className="font-semibold">{stats.pendingJobs}</span>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
