// Completed Jobs View - Shows all completed jobs for contractors
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  CurrencyDollar,
  MapPin,
  Calendar,
  Star,
  Clock,
  FileText,
  Camera,
  ArrowRight,
  Trophy,
  TrendUp,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { JobDetails } from './JobDetails';
import type { Job, User } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { toast } from 'sonner';

interface CompletedJobsViewProps {
  user: User;
}

export function CompletedJobsView({ user }: CompletedJobsViewProps) {
  const [completedJobs, setCompletedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'rating'>('date');
  const [filterYear, setFilterYear] = useState<string>('all');

  useEffect(() => {
    loadCompletedJobs();
  }, [user]);

  const loadCompletedJobs = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const myCompletedJobs = allJobs.filter(job => {
        if (job.contractorId !== user.id) return false;
        return job.status === 'completed';
      });
      
      setCompletedJobs(myCompletedJobs);
    } catch (error) {
      console.error('Failed to load completed jobs:', error);
      toast.error('Failed to load completed jobs');
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSorted = completedJobs
    .filter(job => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return job.title.toLowerCase().includes(query) ||
               job.address.city.toLowerCase().includes(query) ||
               job.description?.toLowerCase().includes(query);
      }
      return true;
    })
    .filter(job => {
      if (filterYear === 'all') return true;
      const jobYear = new Date(job.completedAt || job.updatedAt).getFullYear();
      return jobYear.toString() === filterYear;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          const dateA = new Date(a.completedAt || a.updatedAt).getTime();
          const dateB = new Date(b.completedAt || b.updatedAt).getTime();
          return dateB - dateA;
        case 'amount':
          return (b.actualCost || b.estimatedCost?.min || 0) - (a.actualCost || a.estimatedCost?.min || 0);
        case 'rating':
          return (b.rating?.overallScore || 0) - (a.rating?.overallScore || 0);
        default:
          return 0;
      }
    });

  const totalEarnings = completedJobs.reduce((sum, job) => {
    return sum + (job.actualCost || job.estimatedCost?.min || 0);
  }, 0);

  const averageRating = completedJobs.length > 0
    ? completedJobs.reduce((sum, job) => sum + (job.rating?.overallScore || 0), 0) / completedJobs.length
    : 0;

  const years = Array.from(new Set(
    completedJobs.map(job => new Date(job.completedAt || job.updatedAt).getFullYear())
  )).sort((a, b) => b - a);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading completed jobs...</p>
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
          loadCompletedJobs();
          setSelectedJob(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Completed Jobs</h1>
          <p className="text-muted-foreground mt-1">
            View your completed work history and achievements
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Completed</p>
                <p className="text-3xl font-bold">{completedJobs.length}</p>
              </div>
              <Trophy className="w-12 h-12 text-yellow-500" weight="duotone" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Earnings</p>
                <p className="text-3xl font-bold">${totalEarnings.toLocaleString()}</p>
              </div>
              <CurrencyDollar className="w-12 h-12 text-green-500" weight="duotone" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Average Rating</p>
                <p className="text-3xl font-bold">{averageRating.toFixed(1)}</p>
              </div>
              <Star className="w-12 h-12 text-blue-500" weight="fill" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <Input
              placeholder="Search jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date (Newest)</SelectItem>
                <SelectItem value="amount">Amount (Highest)</SelectItem>
                <SelectItem value="rating">Rating (Highest)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Jobs List */}
      {filteredAndSorted.length === 0 ? (
        <Card className="p-12 text-center">
          <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
          <h3 className="text-xl font-semibold mb-2">No Completed Jobs</h3>
          <p className="text-muted-foreground">
            {searchQuery ? 'No jobs match your search.' : 'Complete jobs to see them here.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSorted.map((job) => (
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
                    <Badge className="bg-green-500">Completed</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin size={16} />
                    <span>{job.address.city}, {job.address.state}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground mb-1">Amount</div>
                      <div className="font-semibold text-lg">
                        ${(job.actualCost || job.estimatedCost?.min || 0).toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1">Completed</div>
                      <div className="font-semibold">
                        {job.completedAt 
                          ? new Date(job.completedAt).toLocaleDateString()
                          : new Date(job.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {job.rating && (
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-500" weight="fill" />
                      <span className="font-semibold">{job.rating.overallScore}/5</span>
                      {job.rating.comment && (
                        <span className="text-sm text-muted-foreground line-clamp-1">
                          "{job.rating.comment}"
                        </span>
                      )}
                    </div>
                  )}

                  <Button variant="ghost" size="sm" className="w-full">
                    View Details <ArrowRight size={16} className="ml-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

