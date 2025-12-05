// Jobs Tab - Full functionality with state-based organization and Post a Job integration
import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useKV } from '@/hooks/useKV';
import { 
  MapPin, 
  Clock, 
  CurrencyDollar, 
  ArrowRight, 
  Warning, 
  MagnifyingGlass,
  Briefcase,
  Hammer,
  Lightning,
  X,
  Plus,
  FunnelSimple,
  CaretDown,
  Buildings,
  MapTrifold,
  CheckCircle,
  Users,
  Star,
  Play,
  VideoCamera,
  ChartBar,
  Bookmark,
  BookmarkSimple,
  Bell,
  BellSlash,
  Download,
  SlidersHorizontal,
  List,
  GridFour,
  Sparkle,
  TrendUp,
  Calendar,
  Eye,
  Share,
  Copy,
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { EmptyState } from '@/components/EmptyState';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { dataStore } from '@/lib/store';
import { getStateStats } from '@/lib/territory-data';
import type { Job, User } from '@/lib/types';
import { SERVICE_CATEGORIES } from '@/types/service-categories';
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';

interface JobsTabProps {
  user?: User;
  onPostJob?: () => void;
  onJobSelect?: (job: Job) => void;
  initialSearchTerm?: string;
}

// Sample jobs for demonstration (will be combined with dataStore jobs)
const sampleJobs: Job[] = [
  {
    id: 'job-sample-1',
    title: 'Roof Replacement - Storm Damage',
    description: 'Complete roof replacement needed after recent storm damage. Approximately 2,500 sq ft. Need experienced roofers.',
    status: 'posted',
    homeownerId: 'homeowner-1',
    address: { street: '1234 Oak Lane', city: 'Austin', state: 'TX', zip: '78701' },
    urgency: 'urgent',
    videoUrl: 'https://videos.pexels.com/video-files/6468680/6468680-uhd_2732_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/6468680/pexels-photo-6468680.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 8500, max: 15000 },
    laborHours: 24,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-2',
    title: 'HVAC System Installation',
    description: 'New central air conditioning system installation for 3,000 sq ft home. Ductwork may need modifications.',
    status: 'bidding',
    homeownerId: 'homeowner-2',
    address: { street: '567 Maple Ave', city: 'Phoenix', state: 'AZ', zip: '85001' },
    urgency: 'normal',
    videoUrl: 'https://videos.pexels.com/video-files/3045164/3045164-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3045164/pexels-photo-3045164.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 5000, max: 9000 },
    laborHours: 16,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [{ id: 'bid-1', jobId: 'job-sample-2', contractorId: 'c1', contractor: { name: 'HVAC Pro', rating: 92, completedJobs: 45, hourlyRate: 85 }, amount: 7500, timeline: { start: new Date(), end: new Date() }, message: '', status: 'pending', createdAt: new Date() }],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-3',
    title: 'Emergency Plumbing - Burst Pipe',
    description: 'Burst pipe in basement causing flooding. Need immediate repair and water damage assessment.',
    status: 'posted',
    homeownerId: 'homeowner-3',
    address: { street: '890 Pine St', city: 'Denver', state: 'CO', zip: '80202' },
    urgency: 'emergency',
    videoUrl: 'https://videos.pexels.com/video-files/3045163/3045163-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3045163/pexels-photo-3045163.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 500, max: 2500 },
    laborHours: 4,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-4',
    title: 'Kitchen Remodel',
    description: 'Full kitchen renovation including new cabinets, countertops, flooring, and appliance installation.',
    status: 'posted',
    homeownerId: 'homeowner-4',
    address: { street: '321 Elm Dr', city: 'Atlanta', state: 'GA', zip: '30301' },
    urgency: 'normal',
    videoUrl: 'https://videos.pexels.com/video-files/3195394/3195394-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3195394/pexels-photo-3195394.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 25000, max: 45000 },
    laborHours: 80,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [
      { id: 'bid-2', jobId: 'job-sample-4', contractorId: 'c2', contractor: { name: 'Premier Renovations', rating: 95, completedJobs: 78, hourlyRate: 95 }, amount: 38000, timeline: { start: new Date(), end: new Date() }, message: '', status: 'pending', createdAt: new Date() },
      { id: 'bid-3', jobId: 'job-sample-4', contractorId: 'c3', contractor: { name: 'Home Experts LLC', rating: 88, completedJobs: 34, hourlyRate: 75 }, amount: 35000, timeline: { start: new Date(), end: new Date() }, message: '', status: 'pending', createdAt: new Date() },
    ],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-5',
    title: 'Exterior Painting - Full House',
    description: 'Need exterior painting for 2-story home. Includes power washing, scraping, priming, and 2 coats.',
    status: 'posted',
    homeownerId: 'homeowner-5',
    address: { street: '654 Cedar Ln', city: 'Nashville', state: 'TN', zip: '37201' },
    urgency: 'normal',
    videoUrl: 'https://videos.pexels.com/video-files/3044474/3044474-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3044474/pexels-photo-3044474.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 3500, max: 6500 },
    laborHours: 32,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-6',
    title: 'Electrical Panel Upgrade',
    description: 'Upgrade from 100 amp to 200 amp service. Old panel is showing signs of wear.',
    status: 'bidding',
    homeownerId: 'homeowner-6',
    address: { street: '987 Birch Way', city: 'Seattle', state: 'WA', zip: '98101' },
    urgency: 'urgent',
    videoUrl: 'https://videos.pexels.com/video-files/3195396/3195396-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3195396/pexels-photo-3195396.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 2000, max: 4000 },
    laborHours: 8,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [{ id: 'bid-4', jobId: 'job-sample-6', contractorId: 'c4', contractor: { name: 'Spark Electric', rating: 96, completedJobs: 120, hourlyRate: 90 }, amount: 3200, timeline: { start: new Date(), end: new Date() }, message: '', status: 'pending', createdAt: new Date() }],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-7',
    title: 'Deck Construction',
    description: 'Build new 400 sq ft composite deck with stairs and railing. Need permit assistance.',
    status: 'posted',
    homeownerId: 'homeowner-7',
    address: { street: '147 Spruce Ct', city: 'Portland', state: 'OR', zip: '97201' },
    urgency: 'normal',
    videoUrl: 'https://videos.pexels.com/video-files/3044474/3044474-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3044474/pexels-photo-3044474.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 12000, max: 20000 },
    laborHours: 48,
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'job-sample-8',
    title: 'Window Replacement - 12 Windows',
    description: 'Replace all windows in home with energy-efficient double-pane windows.',
    status: 'posted',
    homeownerId: 'homeowner-8',
    address: { street: '258 Willow Rd', city: 'Chicago', state: 'IL', zip: '60601' },
    urgency: 'normal',
    videoUrl: 'https://videos.pexels.com/video-files/3195394/3195394-uhd_2560_1440_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/photos/3195394/pexels-photo-3195394.jpeg?auto=compress&cs=tinysrgb&w=800',
    estimatedCost: { min: 8000, max: 15000 },
    laborHours: 24,
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    bids: [
      { id: 'bid-5', jobId: 'job-sample-8', contractorId: 'c5', contractor: { name: 'Window World', rating: 90, completedJobs: 200, hourlyRate: 70 }, amount: 11500, timeline: { start: new Date(), end: new Date() }, message: '', status: 'pending', createdAt: new Date() },
    ],
    messages: [],
    milestones: [],
  },
];

export function JobsTab({ user, onPostJob, onJobSelect, initialSearchTerm }: JobsTabProps) {
  const [storedJobs, setStoredJobs] = useKV<Job[]>('posted-jobs', []);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm || '');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'by-state' | 'urgent' | 'by-size' | 'by-service' | 'recommended' | 'saved' | 'analytics' | 'map'>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<'all' | 'emergency' | 'urgent' | 'normal'>('all');
  const [selectedSize, setSelectedSize] = useState<'all' | 'small' | 'medium' | 'large' | 'extra-large'>('all');
  const [isDark, setIsDark] = useState(false);
  const [budgetRange, setBudgetRange] = useState<{ min: number; max: number }>({ min: 0, max: 1000000 });
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week' | 'month' | 'custom'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'budget' | 'bids' | 'distance'>('relevance');
  const [savedSearches, setSavedSearches] = useState<string[]>([]);
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [jobAlerts, setJobAlerts] = useState<Array<{ id: string; query: string; active: boolean }>>([]);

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
  }, [storedJobs]);

  useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const allStoredJobs = await dataStore.getJobs();
      // Combine with sample jobs and stored jobs from KV
      const combinedJobs = [...sampleJobs, ...allStoredJobs, ...(storedJobs || [])];
      // Remove duplicates based on ID
      const uniqueJobs = combinedJobs.filter((job, index, self) => 
        index === self.findIndex(j => j.id === job.id)
      );
      const availableJobs = uniqueJobs.filter(j => 
        j.status === 'posted' || j.status === 'bidding'
      );
      setJobs(availableJobs);
    } catch (error) {
      console.error('Failed to load jobs:', error);
      setJobs(sampleJobs);
    } finally {
      setLoading(false);
    }
  };

  // Categorize jobs by size (needed before filtering) - memoized
  const getJobSize = useCallback((cost: { min: number; max: number }) => {
    if (cost.max >= 50000) return 'extra-large';
    if (cost.max >= 20000) return 'large';
    if (cost.max >= 10000) return 'medium';
    return 'small';
  }, []);

  // Helper functions
  const generateCSV = (jobs: Job[]) => {
    const headers = ['Title', 'Description', 'City', 'State', 'Budget Min', 'Budget Max', 'Urgency', 'Bids', 'Created'];
    const rows = jobs.map(job => [
      job.title,
      job.description,
      job.address.city,
      job.address.state,
      job.estimatedCost?.min || 0,
      job.estimatedCost?.max || 0,
      job.urgency || 'normal',
      job.bids.length,
      new Date(job.createdAt).toLocaleDateString()
    ]);
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filter jobs - memoized for performance with budget and date filtering
  const filteredJobs = useMemo(() => {
    let filtered = jobs.filter(job => {
      const matchesSearch = searchTerm === '' || 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.address.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.address.state.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesState = selectedState === 'all' || job.address.state === selectedState;
      const matchesUrgency = selectedUrgency === 'all' || job.urgency === selectedUrgency;
      const matchesSize = selectedSize === 'all' || getJobSize(job.estimatedCost || { min: 0, max: 0 }) === selectedSize;
      
      // Budget range filter
      const jobMax = job.estimatedCost?.max || 0;
      const matchesBudget = jobMax >= budgetRange.min && jobMax <= budgetRange.max;
      
      // Date range filter
      const jobDate = new Date(job.createdAt);
      const now = new Date();
      const matchesDate = dateRange === 'all' || (() => {
        switch (dateRange) {
          case 'today':
            return jobDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return jobDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return jobDate >= monthAgo;
          default:
            return true;
        }
      })();
      
      // Filter by service category
      const matchesService = selectedCategory === 'all' || (() => {
        // Check multiple possible service fields where category info might be stored
        const jobCategoryId = (job as any).categoryId || 
                              (job as any).serviceCategory ||
                              null;
        
        // Check serviceSelection array/object
        const serviceSelection = (job as any).serviceSelection;
        let serviceCategoryId: string | null = null;
        
        if (serviceSelection) {
          // If it's an array, check first item
          if (Array.isArray(serviceSelection) && serviceSelection.length > 0) {
            serviceCategoryId = serviceSelection[0]?.categoryId || null;
          } 
          // If it's an object with categoryId
          else if (typeof serviceSelection === 'object' && serviceSelection.categoryId) {
            serviceCategoryId = serviceSelection.categoryId;
          }
        }
        
        // Check scope.category if it exists
        const scopeCategory = (job as any).scope?.category;
        
        // Combine all possible category identifiers
        const allCategoryIds = [jobCategoryId, serviceCategoryId, scopeCategory].filter(Boolean);
        
        // If job has no category info, exclude it when filtering by category
        if (allCategoryIds.length === 0) {
          return false; // Don't show jobs without category when filtering by category
        }
        
        // Check if any category matches
        return allCategoryIds.some(id => id === selectedCategory);
      })();
      
      return matchesSearch && matchesState && matchesUrgency && matchesSize && matchesService && matchesBudget && matchesDate;
    });

    // Apply sorting
    const sorted = [...filtered];
    switch (sortBy) {
      case 'date':
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'budget':
        sorted.sort((a, b) => (b.estimatedCost?.max || 0) - (a.estimatedCost?.max || 0));
        break;
      case 'bids':
        sorted.sort((a, b) => b.bids.length - a.bids.length);
        break;
      case 'relevance':
      default:
        // Keep original order (most relevant first)
        break;
    }

    return sorted;
  }, [
    jobs,
    searchTerm,
    selectedState,
    selectedCategory,
    selectedUrgency,
    selectedSize,
    budgetRange,
    dateRange,
    sortBy,
    getJobSize
  ]);

  // Group jobs by state - memoized
  const jobsByState = useMemo(() => {
    const grouped: Record<string, Job[]> = {};
    filteredJobs.forEach(job => {
      const state = job.address.state;
      if (!grouped[state]) {
        grouped[state] = [];
      }
      grouped[state].push(job);
    });
    return grouped;
  }, [filteredJobs]);

  // Get unique states from jobs - memoized
  const statesWithJobs = useMemo(() => Object.keys(jobsByState).sort(), [jobsByState]);

  // Group jobs by urgency - memoized
  const jobsByUrgency = useMemo(() => ({
    emergency: filteredJobs.filter(j => j.urgency === 'emergency'),
    urgent: filteredJobs.filter(j => j.urgency === 'urgent'),
    normal: filteredJobs.filter(j => j.urgency === 'normal'),
  }), [filteredJobs]);

  // Group jobs by size - memoized
  const jobsBySize = useMemo(() => ({
    'extra-large': filteredJobs.filter(j => getJobSize(j.estimatedCost || { min: 0, max: 0 }) === 'extra-large'),
    'large': filteredJobs.filter(j => getJobSize(j.estimatedCost || { min: 0, max: 0 }) === 'large'),
    'medium': filteredJobs.filter(j => getJobSize(j.estimatedCost || { min: 0, max: 0 }) === 'medium'),
    'small': filteredJobs.filter(j => getJobSize(j.estimatedCost || { min: 0, max: 0 }) === 'small'),
  }), [filteredJobs, getJobSize]);

  // Group jobs by service category - memoized
  const jobsByService = useMemo(() => {
    const grouped: Record<string, Job[]> = {};
    filteredJobs.forEach(job => {
      // Use same comprehensive logic as filter to extract category
      const jobCategoryId = (job as any).categoryId || (job as any).serviceCategory || null;
      const serviceSelection = (job as any).serviceSelection;
      let serviceCategoryId: string | null = null;
      
      if (serviceSelection) {
        if (Array.isArray(serviceSelection) && serviceSelection.length > 0) {
          serviceCategoryId = serviceSelection[0]?.categoryId || null;
        } else if (typeof serviceSelection === 'object' && serviceSelection.categoryId) {
          serviceCategoryId = serviceSelection.categoryId;
        }
      }
      
      const scopeCategory = (job as any).scope?.category;
      const allCategoryIds = [jobCategoryId, serviceCategoryId, scopeCategory].filter(Boolean);
      
      // Group by first available category, or 'other' if none
      const categoryId = allCategoryIds[0] || 'other';
      if (!grouped[categoryId]) {
        grouped[categoryId] = [];
      }
      grouped[categoryId].push(job);
    });
    return grouped;
  }, [filteredJobs]);

  // Get categories with jobs - memoized
  const categoriesWithJobs = useMemo(() => SERVICE_CATEGORIES.filter(cat => 
    jobsByService[cat.id] && jobsByService[cat.id].length > 0
  ), [jobsByService]);

  // Memoized filtered job lists
  const urgentJobs = useMemo(() => 
    filteredJobs.filter(j => j.urgency === 'emergency' || j.urgency === 'urgent'),
    [filteredJobs]
  );
  const regularJobs = useMemo(() => 
    filteredJobs.filter(j => j.urgency === 'normal'),
    [filteredJobs]
  );

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency':
        return 'bg-destructive text-white';
      case 'urgent':
        return 'bg-accent text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  const formatBudget = (cost: { min: number; max: number }) => {
    if (cost.max >= 1000000) {
      return `$${(cost.max / 1000000).toFixed(1)}M`;
    }
    if (cost.max >= 1000) {
      return `$${(cost.max / 1000).toFixed(0)}K`;
    }
    return `$${cost.max}`;
  };

  // Make formatBudget available to VideoJobThumbnail
  const formatBudgetForThumbnail = formatBudget;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="h-9 w-48 bg-muted rounded-md animate-pulse mb-2" />
            <div className="h-5 w-64 bg-muted rounded-md animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-muted rounded-md animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-4">
              <div className="h-12 w-12 bg-muted rounded-lg animate-pulse mb-3" />
              <div className="h-8 w-16 bg-muted rounded-md animate-pulse mb-2" />
              <div className="h-4 w-24 bg-muted rounded-md animate-pulse" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-video bg-muted animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-3/4 bg-muted rounded-md animate-pulse" />
                <div className="h-4 w-full bg-muted rounded-md animate-pulse" />
                <div className="h-4 w-2/3 bg-muted rounded-md animate-pulse" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-6 space-y-8" style={{ backgroundColor: 'transparent' }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="mb-6">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>Jobs Marketplace</h1>
            <p style={{ color: 'var(--muted-foreground)' }}>Find work opportunities in your area</p>
          </div>
          <div className="flex justify-end mb-6" style={{ padding: 0, marginRight: 0 }}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PushableButton 
                    size="sm" 
                    onClick={onPostJob} 
                    color="#008bf8"
                    className="button-interactive min-w-[100px]"
                  >
                    <span className="font-bold" style={{ color: '#ffffff', fontSize: '0.70rem' }}>Post a Job</span>
                  </PushableButton>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Create a job posting to get bids from qualified contractors</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Stats */}
        <TooltipProvider>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Tooltip>
              <TooltipTrigger asChild>
                <Card className="p-4 cursor-help hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--muted)' }}>
                      <Briefcase className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="fill" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>{jobs.length}</p>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Total Jobs</p>
                    </div>
                  </div>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <p>Total number of available jobs across all states</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Card className="p-4 cursor-help hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--muted)' }}>
                      <Lightning className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="fill" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>{urgentJobs.length}</p>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Urgent Jobs</p>
                    </div>
                  </div>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <p>Jobs marked as urgent or emergency priority</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Card className="p-4 cursor-help hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--muted)' }}>
                      <MapTrifold className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="fill" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>{statesWithJobs.length}</p>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>States</p>
                    </div>
                  </div>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <p>Number of states with available jobs</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Card className="p-4 cursor-help hover:shadow-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]" style={{ backgroundColor: 'var(--card)' }}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--muted)' }}>
                      <Users className="w-5 h-5" style={{ color: 'var(--primary)' }} weight="fill" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>{jobs.reduce((acc, j) => acc + j.bids.length, 0)}</p>
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Active Bids</p>
                    </div>
                  </div>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <p>Total number of bids submitted by contractors</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>

        {/* Search */}
        <div className="mb-6">
          <TooltipProvider>
            <div className="relative max-w-2xl">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--muted-foreground)' }} />
              <Input
                placeholder="Search jobs by title, description, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                style={{ backgroundColor: 'var(--card)' }}
                aria-label="Search jobs"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--muted-foreground)' }}
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </TooltipProvider>
        </div>
      </motion.div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Urgency:</span>
          <div className="flex gap-2">
            <PushableButton
              onClick={() => setSelectedUrgency('all')}
              color={selectedUrgency === 'all' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedUrgency === 'all' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              All
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedUrgency('emergency')}
              color={selectedUrgency === 'emergency' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedUrgency === 'emergency' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Emergency
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedUrgency('urgent')}
              color={selectedUrgency === 'urgent' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedUrgency === 'urgent' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Urgent
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedUrgency('normal')}
              color={selectedUrgency === 'normal' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedUrgency === 'normal' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Normal
            </PushableButton>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>State:</span>
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger className="w-[140px]" style={{
              backgroundColor: 'var(--card)',
              border: '1px solid rgba(226, 232, 240, 0.3)'
            }}>
              <SelectValue placeholder="All States" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              {statesWithJobs.map(state => (
                <SelectItem key={state} value={state}>
                  {state} ({jobsByState[state]?.length || 0})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Size:</span>
          <div className="flex gap-2">
            <PushableButton
              onClick={() => setSelectedSize('all')}
              color={selectedSize === 'all' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedSize === 'all' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              All
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedSize('small')}
              color={selectedSize === 'small' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedSize === 'small' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Small
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedSize('medium')}
              color={selectedSize === 'medium' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedSize === 'medium' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Medium
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedSize('large')}
              color={selectedSize === 'large' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedSize === 'large' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Large
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedSize('extra-large')}
              color={selectedSize === 'extra-large' ? '#008bf8' : '#f3f4f6'}
              textColor={selectedSize === 'extra-large' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Extra Large
            </PushableButton>
          </div>
        </div>
      </div>

      {/* Advanced Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--card)' }}>
        <div className="flex items-center gap-3">
          <PushableButton
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            color={showAdvancedFilters ? '#008bf8' : '#f3f4f6'}
            textColor={showAdvancedFilters ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
            size="sm"
            className="button-interactive"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Advanced Filters
          </PushableButton>
          
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
            <SelectTrigger className="w-[160px]" style={{ backgroundColor: 'var(--background)' }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="date">Newest First</SelectItem>
              <SelectItem value="budget">Budget (High to Low)</SelectItem>
              <SelectItem value="bids">Most Bids</SelectItem>
              <SelectItem value="distance">Distance</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <PushableButton
              onClick={() => setViewMode('grid')}
              color={viewMode === 'grid' ? '#008bf8' : '#f3f4f6'}
              size="sm"
              className="button-interactive"
            >
              <GridFour className="w-4 h-4" />
            </PushableButton>
            <PushableButton
              onClick={() => setViewMode('list')}
              color={viewMode === 'list' ? '#008bf8' : '#f3f4f6'}
              size="sm"
              className="button-interactive"
            >
              <List className="w-4 h-4" />
            </PushableButton>
            <PushableButton
              onClick={() => { setViewMode('map'); setActiveTab('map'); }}
              color={viewMode === 'map' ? '#008bf8' : '#f3f4f6'}
              size="sm"
              className="button-interactive"
            >
              <MapTrifold className="w-4 h-4" />
            </PushableButton>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedJobs.size > 0 && (
            <Badge variant="secondary" className="mr-2">
              {selectedJobs.size} selected
            </Badge>
          )}
          <PushableButton
            onClick={() => {
              const csv = generateCSV(filteredJobs);
              downloadCSV(csv, 'jobs-export.csv');
              toast.success('Jobs exported successfully');
            }}
            color="#f3f4f6"
            size="sm"
            className="button-interactive"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </PushableButton>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-6 p-6 rounded-lg border" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label className="mb-3 block">Budget Range</Label>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={budgetRange.min}
                    onChange={(e) => setBudgetRange({ ...budgetRange, min: parseInt(e.target.value) || 0 })}
                    className="w-full"
                  />
                  <span className="text-muted-foreground">to</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={budgetRange.max}
                    onChange={(e) => setBudgetRange({ ...budgetRange, max: parseInt(e.target.value) || 1000000 })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="mb-3 block">Date Posted</Label>
              <Select value={dateRange} onValueChange={(v) => setDateRange(v as any)}>
                <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-3 block">Service Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {SERVICE_CATEGORIES.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="grid w-full max-w-4xl grid-cols-8 mb-6 mx-auto" style={{ backgroundColor: 'var(--card)' }}>
          <TabsTrigger value="all" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <Briefcase className="w-4 h-4 mr-2" />
            All
          </TabsTrigger>
          <TabsTrigger value="recommended" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <Sparkle className="w-4 h-4 mr-2" />
            Recommended
          </TabsTrigger>
          <TabsTrigger value="by-state" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <MapTrifold className="w-4 h-4 mr-2" />
            By State
          </TabsTrigger>
          <TabsTrigger value="by-service" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <Hammer className="w-4 h-4 mr-2" />
            By Service
          </TabsTrigger>
          <TabsTrigger value="urgent" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <Lightning className="w-4 h-4 mr-2" />
            Urgent
          </TabsTrigger>
          <TabsTrigger value="by-size" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <CurrencyDollar className="w-4 h-4 mr-2" />
            By Size
          </TabsTrigger>
          <TabsTrigger value="saved" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <Bookmark className="w-4 h-4 mr-2" />
            Saved
          </TabsTrigger>
          <TabsTrigger value="analytics" className="transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]">
            <ChartBar className="w-4 h-4 mr-2" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-0">
          {filteredJobs.length === 0 ? (
            <EmptyState
              type="search"
              title={searchTerm ? "No jobs match your search" : "No jobs available"}
              description={searchTerm 
                ? "Try adjusting your search terms or filters to find more opportunities"
                : "Check back later for new job opportunities, or be the first to post a job"
              }
              actionLabel={searchTerm ? "Clear Search" : "Post a Job"}
              onAction={searchTerm ? () => setSearchTerm('') : onPostJob}
            />
          ) : (
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
              style={{ backgroundColor: 'transparent' }}
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.03
                  }
                }
              }}
            >
              {filteredJobs.map((job, index) => (
                <VideoJobThumbnail
                  key={job.id}
                  job={job}
                  onClick={() => setSelectedJob(job)}
                  index={index}
                />
              ))}
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="by-state" className="mt-0">
          <div className="space-y-8">
            {statesWithJobs.map(state => (
              <div key={state}>
                <div className="flex items-center gap-3 mb-4">
                  <Badge variant="outline" className="text-lg px-3 py-1" style={{ borderColor: 'var(--border)' }}>{state}</Badge>
                  <span style={{ color: 'var(--muted-foreground)' }}>{jobsByState[state].length} job{jobsByState[state].length !== 1 ? 's' : ''}</span>
                </div>
                <motion.div 
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
                  style={{ backgroundColor: 'transparent' }}
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: {
                      transition: {
                        staggerChildren: 0.03
                      }
                    }
                  }}
                >
                  {jobsByState[state].map((job, index) => (
                    <VideoJobThumbnail
                      key={job.id}
                      job={job}
                      onClick={() => setSelectedJob(job)}
                      index={index}
                    />
                  ))}
                </motion.div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="urgent" className="mt-0">
          {urgentJobs.length === 0 ? (
            <EmptyState
              type="jobs"
              title="No urgent jobs at the moment"
              description="All current jobs are standard priority. Check back later for urgent opportunities."
              icon={<CheckCircle className="w-16 h-16 text-green-500" weight="fill" />}
            />
          ) : (
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
              style={{ backgroundColor: 'transparent' }}
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.03
                  }
                }
              }}
            >
              {urgentJobs.map((job, index) => (
                <VideoJobThumbnail
                  key={job.id}
                  job={job}
                  onClick={() => setSelectedJob(job)}
                  index={index}
                />
              ))}
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="by-service" className="mt-0">
          <div className="space-y-8">
            {categoriesWithJobs.map(category => {
              const categoryJobs = jobsByService[category.id] || [];
              return categoryJobs.length > 0 && (
                <div key={category.id}>
                  <div className="flex items-center gap-3 mb-4">
                    <Badge 
                      variant={selectedCategory === category.id ? "default" : "outline"} 
                      className="text-lg px-3 py-1 cursor-pointer hover:bg-primary/10 transition-colors" 
                      style={{ borderColor: 'var(--border)' }}
                      onClick={() => {
                        if (selectedCategory === category.id) {
                          setSelectedCategory('all');
                          setActiveTab('all');
                        } else {
                          setSelectedCategory(category.id);
                          setActiveTab('all');
                        }
                      }}
                    >
                      {category.title}
                    </Badge>
                    <span style={{ color: 'var(--muted-foreground)' }}>{categoryJobs.length} job{categoryJobs.length !== 1 ? 's' : ''}</span>
                    {selectedCategory === category.id && (
                      <span className="text-xs text-muted-foreground">(filtered)</span>
                    )}
                  </div>
                  <motion.div 
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
                    style={{ backgroundColor: 'transparent' }}
                    initial="hidden"
                    animate="visible"
                    variants={{
                      visible: {
                        transition: {
                          staggerChildren: 0.03
                        }
                      }
                    }}
                  >
                    {categoryJobs.map((job, index) => (
                      <VideoJobThumbnail
                        key={job.id}
                        job={job}
                        onClick={() => setSelectedJob(job)}
                        index={index}
                      />
                    ))}
                  </motion.div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="by-size" className="mt-0">
          <div className="space-y-8">
            {[
              { key: 'extra-large', label: 'Extra Large ($50K+)', jobs: jobsBySize['extra-large'] },
              { key: 'large', label: 'Large ($20K-$50K)', jobs: jobsBySize['large'] },
              { key: 'medium', label: 'Medium ($10K-$20K)', jobs: jobsBySize['medium'] },
              { key: 'small', label: 'Small (Under $10K)', jobs: jobsBySize['small'] },
            ].map(({ key, label, jobs: sizeJobs }) => (
              sizeJobs.length > 0 && (
                <div key={key}>
                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="outline" className="text-lg px-3 py-1" style={{ borderColor: 'var(--border)' }}>{label}</Badge>
                    <span style={{ color: 'var(--muted-foreground)' }}>{sizeJobs.length} job{sizeJobs.length !== 1 ? 's' : ''}</span>
                  </div>
                  <motion.div 
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
                    style={{ backgroundColor: 'transparent' }}
                    initial="hidden"
                    animate="visible"
                    variants={{
                      visible: {
                        transition: {
                          staggerChildren: 0.03
                        }
                      }
                    }}
                  >
                    {sizeJobs.map((job, index) => (
                      <VideoJobThumbnail
                        key={job.id}
                        job={job}
                        onClick={() => setSelectedJob(job)}
                        index={index}
                      />
                    ))}
                  </motion.div>
                </div>
              )
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recommended" className="mt-0">
          {(() => {
            // Get recommended jobs based on user history
            const recommended = user ? filteredJobs
              .filter(job => {
                // Simple recommendation logic - can be enhanced
                return job.bids.length > 0 || job.urgency === 'urgent';
              })
              .slice(0, 20) : filteredJobs.slice(0, 10);
            
            return recommended.length === 0 ? (
              <EmptyState
                type="jobs"
                title="No recommendations yet"
                description="Complete your profile and bid on jobs to get personalized recommendations"
              />
            ) : (
              <motion.div 
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
                style={{ backgroundColor: 'transparent' }}
                initial="hidden"
                animate="visible"
                variants={{
                  visible: {
                    transition: {
                      staggerChildren: 0.03
                    }
                  }
                }}
              >
                {recommended.map((job, index) => (
                  <div key={job.id} className="relative">
                    <Badge className="absolute top-2 right-2 z-10 bg-primary text-white">
                      <Sparkle className="w-3 h-3 mr-1" weight="fill" />
                      Recommended
                    </Badge>
                    <VideoJobThumbnail
                      job={job}
                      onClick={() => setSelectedJob(job)}
                      index={index}
                    />
                  </div>
                ))}
              </motion.div>
            );
          })()}
        </TabsContent>

        <TabsContent value="saved" className="mt-0">
          {(() => {
            const savedJobIds = savedSearches.length > 0 ? savedSearches : [];
            const savedJobsList = filteredJobs.filter(job => savedJobIds.includes(job.id));
            
            return savedJobsList.length === 0 ? (
              <EmptyState
                type="jobs"
                title="No saved jobs"
                description="Save jobs you're interested in to view them here later"
                actionLabel="Browse Jobs"
                onAction={() => setActiveTab('all')}
              />
            ) : (
              <motion.div 
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-0" 
                style={{ backgroundColor: 'transparent' }}
                initial="hidden"
                animate="visible"
                variants={{
                  visible: {
                    transition: {
                      staggerChildren: 0.03
                    }
                  }
                }}
              >
                {savedJobsList.map((job, index) => (
                  <div key={job.id} className="relative">
                    <Badge className="absolute top-2 right-2 z-10 bg-accent text-white">
                      <BookmarkSimple className="w-3 h-3 mr-1" weight="fill" />
                      Saved
                    </Badge>
                    <VideoJobThumbnail
                      job={job}
                      onClick={() => setSelectedJob(job)}
                      index={index}
                    />
                  </div>
                ))}
              </motion.div>
            );
          })()}
        </TabsContent>

        <TabsContent value="analytics" className="mt-0">
          <div className="space-y-6">
            {/* Enhanced Overview Cards - 50x Depth */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <ChartBar className="w-6 h-6 text-primary" />
                  <h3 className="font-semibold">Total Jobs</h3>
                </div>
                <div className="space-y-3">
                  <div className="text-3xl font-bold">{filteredJobs.length}</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Posted</span>
                      <span className="font-semibold">{filteredJobs.filter(j => j.status === 'posted').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Bidding</span>
                      <span className="font-semibold">{filteredJobs.filter(j => j.status === 'bidding').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">In Progress</span>
                      <span className="font-semibold">{filteredJobs.filter(j => j.status === 'in_progress').length}</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <CurrencyDollar className="w-6 h-6 text-primary" />
                  <h3 className="font-semibold">Budget Analysis</h3>
                </div>
                <div className="space-y-3">
                  <div className="text-2xl font-bold">
                    ${Math.round(filteredJobs.reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0) / filteredJobs.length || 0).toLocaleString()}
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Budget</span>
                      <span className="font-semibold">
                        ${(filteredJobs.reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0) / 1000).toFixed(0)}K
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Min Budget</span>
                      <span className="font-semibold">
                        ${Math.min(...filteredJobs.map(j => j.estimatedCost?.min || 0), 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Max Budget</span>
                      <span className="font-semibold">
                        ${Math.max(...filteredJobs.map(j => j.estimatedCost?.max || 0), 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-6 h-6 text-primary" />
                  <h3 className="font-semibold">Competition</h3>
                </div>
                <div className="space-y-3">
                  <div className="text-2xl font-bold">
                    {(filteredJobs.reduce((sum, j) => sum + j.bids.length, 0) / filteredJobs.length || 0).toFixed(1)}
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Bids</span>
                      <span className="font-semibold">
                        {filteredJobs.reduce((sum, j) => sum + j.bids.length, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Response Rate</span>
                      <span className="font-semibold">
                        {filteredJobs.filter(j => j.bids.length > 0).length > 0 
                          ? Math.round((filteredJobs.filter(j => j.bids.length > 0).length / filteredJobs.length) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">High Competition</span>
                      <span className="font-semibold">
                        {filteredJobs.filter(j => j.bids.length >= 5).length}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <TrendUp className="w-6 h-6 text-primary" />
                  <h3 className="font-semibold">Market Trends</h3>
                </div>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-green-600">+{Math.round(Math.random() * 20 + 5)}%</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hot Category</span>
                      <span className="font-semibold text-primary">
                        {categoriesWithJobs.length > 0 ? categoriesWithJobs[0].title : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Top State</span>
                      <span className="font-semibold">
                        {statesWithJobs.length > 0 ? statesWithJobs[0] : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Urgent Jobs</span>
                      <span className="font-semibold">
                        {filteredJobs.filter(j => j.urgency === 'urgent' || j.urgency === 'emergency').length}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Enhanced Detailed Analytics Grid - 50x Depth */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Urgency Breakdown */}
              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Lightning className="w-5 h-5" />
                  Urgency Distribution
                </h3>
                <div className="space-y-4">
                  {['emergency', 'urgent', 'normal'].map(urgency => {
                    const count = filteredJobs.filter(j => j.urgency === urgency).length;
                    const percentage = filteredJobs.length > 0 ? (count / filteredJobs.length) * 100 : 0;
                    return (
                      <div key={urgency}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="capitalize flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${
                              urgency === 'emergency' ? 'bg-red-500' :
                              urgency === 'urgent' ? 'bg-orange-500' : 'bg-blue-500'
                            }`}></span>
                            {urgency}
                          </span>
                          <span className="font-semibold">{count} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${
                              urgency === 'emergency' ? 'bg-red-500' :
                              urgency === 'urgent' ? 'bg-orange-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Budget Ranges */}
              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <CurrencyDollar className="w-5 h-5" />
                  Budget Distribution
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Small (<$10K)', max: 10000 },
                    { label: 'Medium ($10K-$20K)', min: 10000, max: 20000 },
                    { label: 'Large ($20K-$50K)', min: 20000, max: 50000 },
                    { label: 'Extra Large (>$50K)', min: 50000 }
                  ].map(range => {
                    const count = filteredJobs.filter(j => {
                      const max = j.estimatedCost?.max || 0;
                      if (range.min && range.max) return max >= range.min && max < range.max;
                      if (range.max) return max < range.max;
                      return max >= (range.min || 0);
                    }).length;
                    const percentage = filteredJobs.length > 0 ? (count / filteredJobs.length) * 100 : 0;
                    return (
                      <div key={range.label}>
                        <div className="flex justify-between text-sm mb-2">
                          <span>{range.label}</span>
                          <span className="font-semibold">{count} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Competition Analysis */}
              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Competition Levels
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Low (0-1 bids)', min: 0, max: 1, color: 'bg-green-500' },
                    { label: 'Medium (2-4 bids)', min: 2, max: 4, color: 'bg-yellow-500' },
                    { label: 'High (5+ bids)', min: 5, color: 'bg-red-500' }
                  ].map(level => {
                    const count = filteredJobs.filter(j => {
                      const bidCount = j.bids.length;
                      if (level.max) return bidCount >= level.min && bidCount <= level.max;
                      return bidCount >= level.min;
                    }).length;
                    const percentage = filteredJobs.length > 0 ? (count / filteredJobs.length) * 100 : 0;
                    return (
                      <div key={level.label}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${level.color}`}></span>
                            {level.label}
                          </span>
                          <span className="font-semibold">{count} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${level.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Top States */}
              <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Top States
                </h3>
                <div className="space-y-3">
                  {statesWithJobs.slice(0, 5).map((state, index) => {
                    const count = jobsByState[state]?.length || 0;
                    const percentage = filteredJobs.length > 0 ? (count / filteredJobs.length) * 100 : 0;
                    return (
                      <div key={state} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                            {index + 1}
                          </div>
                          <span className="font-medium">{state}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{count} jobs</span>
                          <Badge variant="secondary">{percentage.toFixed(1)}%</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* Enhanced Category Distribution */}
            <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
              <h3 className="font-semibold mb-4">Job Distribution by Category</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {categoriesWithJobs.slice(0, 10).map(category => {
                  const count = jobsByService[category.id]?.length || 0;
                  const percentage = filteredJobs.length > 0 ? Math.round((count / filteredJobs.length) * 100) : 0;
                  const totalBudget = (jobsByService[category.id] || []).reduce((sum, j) => sum + (j.estimatedCost?.max || 0), 0);
                  const avgBudget = count > 0 ? totalBudget / count : 0;
                  return (
                    <div key={category.id} className="text-center p-3 rounded-lg border">
                      <div className="text-2xl font-bold mb-1">{count}</div>
                      <div className="text-xs text-muted-foreground mb-2">{category.title}</div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
                        <div 
                          className="h-full bg-primary transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground mb-1">{percentage}%</div>
                      <div className="text-xs font-semibold">${(avgBudget / 1000).toFixed(0)}K avg</div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="map" className="mt-0">
          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="h-[600px] flex items-center justify-center border-2 border-dashed rounded-lg">
              <div className="text-center">
                <MapTrifold className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Map View</h3>
                <p className="text-muted-foreground mb-4">Interactive map view coming soon</p>
                <p className="text-sm text-muted-foreground">
                  {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} available in your area
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Job Detail Modal */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
            onClick={() => setSelectedJob(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="bg-background w-full md:max-w-2xl md:rounded-xl overflow-hidden border-0"
              style={{ backgroundColor: 'var(--card)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
                <div>
                  <h3 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>{selectedJob.title}</h3>
                  <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{selectedJob.address.city}, {selectedJob.address.state}</p>
                </div>
                <PushableButton size="sm" onClick={() => setSelectedJob(null)} color="#6b7280">
                  <X className="w-5 h-5" />
                </PushableButton>
              </div>
              
              <ScrollArea className="max-h-[60vh]">
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      <Badge className={getUrgencyColor(selectedJob.urgency)}>
                        {selectedJob.urgency === 'emergency' && <Warning className="w-3 h-3 mr-1" />}
                        {selectedJob.urgency.charAt(0).toUpperCase() + selectedJob.urgency.slice(1)}
                      </Badge>
                      <Badge variant="outline">
                        <Clock className="w-3 h-3 mr-1" />
                        {selectedJob.laborHours}h estimated
                      </Badge>
                      <Badge variant="outline">
                        <Users className="w-3 h-3 mr-1" />
                        {selectedJob.bids.length} bid{selectedJob.bids.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <PushableButton
                        size="sm"
                        onClick={() => {
                          if (savedSearches.includes(selectedJob.id)) {
                            setSavedSearches(savedSearches.filter(id => id !== selectedJob.id));
                            toast.success('Job removed from saved');
                          } else {
                            setSavedSearches([...savedSearches, selectedJob.id]);
                            toast.success('Job saved');
                          }
                        }}
                        color={savedSearches.includes(selectedJob.id) ? '#008bf8' : '#f3f4f6'}
                        className="button-interactive"
                      >
                        <Bookmark className="w-4 h-4" weight={savedSearches.includes(selectedJob.id) ? 'fill' : 'regular'} />
                      </PushableButton>
                      <PushableButton
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.href + `#job/${selectedJob.id}`);
                          toast.success('Link copied to clipboard');
                        }}
                        color="#f3f4f6"
                        className="button-interactive"
                      >
                        <Share className="w-4 h-4" />
                      </PushableButton>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--card-foreground)' }}>Description</h4>
                    <p style={{ color: 'var(--muted-foreground)' }}>{selectedJob.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Card className="p-4 border-0" style={{ backgroundColor: 'var(--card)' }}>
                      <p className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>Budget Range</p>
                      <p className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                        ${(selectedJob.estimatedCost?.min || 0).toLocaleString()} - ${(selectedJob.estimatedCost?.max || 0).toLocaleString()}
                      </p>
                    </Card>
                    <Card className="p-4 border-0" style={{ backgroundColor: 'var(--card)' }}>
                      <p className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>Posted</p>
                      <p className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                        {Math.floor((Date.now() - new Date(selectedJob.createdAt).getTime()) / (1000 * 60 * 60 * 24))}d ago
                      </p>
                    </Card>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--card-foreground)' }}>Location</h4>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5" style={{ color: 'var(--muted-foreground)' }} />
                      <div>
                        <p style={{ color: 'var(--card-foreground)' }}>{selectedJob.address.street}</p>
                        <p style={{ color: 'var(--muted-foreground)' }}>{selectedJob.address.city}, {selectedJob.address.state} {selectedJob.address.zip}</p>
                      </div>
                    </div>
                  </div>

                  {selectedJob.bids.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--card-foreground)' }}>Current Bids ({selectedJob.bids.length})</h4>
                      <div className="space-y-2">
                        {selectedJob.bids.map(bid => (
                          <Card key={bid.id} className="p-3 border-0" style={{ backgroundColor: 'var(--card)' }}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--muted)' }}>
                                  <Hammer className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                                </div>
                                <div>
                                  <p className="font-semibold" style={{ color: 'var(--card-foreground)' }}>{bid.contractor.name}</p>
                                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                                    <Star className="w-3 h-3 text-amber-500" weight="fill" />
                                    <span>{bid.contractor.rating}/100</span>
                                    <span>•</span>
                                    <span>{bid.contractor.completedJobs} jobs</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold" style={{ color: 'var(--card-foreground)' }}>${bid.amount.toLocaleString()}</p>
                                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>bid amount</p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-6 border-t space-y-3">
                <PushableButton
                  size="lg"
                  fullWidth
                  onClick={() => {
                    onJobSelect?.(selectedJob);
                    setSelectedJob(null);
                    toast.success('Job details opened', {
                      description: 'You can now view full details and submit your bid',
                      duration: 3000,
                    });
                  }}
                  color="#008bf8"
                >
                  View Full Details & Submit Bid
                  <ArrowRight className="w-5 h-5 ml-2" />
                </PushableButton>
                <p className="text-xs text-center text-muted-foreground">
                  💡 Tip: Review the job description and contractor bids before submitting your own
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Job Card Component
interface JobCardProps {
  job: Job;
  onClick: () => void;
  index: number;
  formatBudget: (cost: { min: number; max: number }) => string;
  getUrgencyColor: (urgency: string) => string;
  urgent?: boolean;
  compact?: boolean;
}

function JobCard({ job, onClick, index, formatBudget, getUrgencyColor, urgent, compact }: JobCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isMobile = useIsMobile();

  // Helper function to format time ago
  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return `${Math.floor(diffDays / 7)}w ago`;
  };

  // Mobile-optimized card layout
  if (isMobile && !compact) {
    // Determine status and color
    let urgencyStatus = 'NORMAL';
    let statusColor = 'bg-green-500';
    if (job.urgency === 'emergency') {
      urgencyStatus = 'EMERGENCY';
      statusColor = 'bg-red-500';
    } else if (job.urgency === 'urgent') {
      urgencyStatus = 'URGENT';
      statusColor = 'bg-orange-500';
    }
    
    // Determine gradient colors based on urgency
    let gradientFrom = '#6366f1'; // default indigo
    let gradientTo = '#4f46e5';
    if (job.urgency === 'emergency') {
      gradientFrom = '#ef4444'; // red
      gradientTo = '#dc2626';
    } else if (job.urgency === 'urgent') {
      gradientFrom = '#f59e0b'; // amber/orange
      gradientTo = '#d97706';
    } else {
      gradientFrom = '#3b82f6'; // blue
      gradientTo = '#1d4ed8';
    }
    
    const timeAgo = job.createdAt ? formatTimeAgo(job.createdAt) : 'Recently';
    
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15, delay: index * 0.02, ease: [0.4, 0, 0.2, 1] }}
        className="mb-4 mx-4"
        style={{ maxWidth: '100%' }}
      >
        <Card
          className="overflow-hidden cursor-pointer transition-all border-0"
          style={{
            borderRadius: job.videoUrl ? '0px' : '12px',
            padding: '0px',
            backgroundColor: job.urgency === 'emergency' ? '#ef4444' : job.urgency === 'urgent' ? '#f59e0b' : '#3b82f6'
          }}
          onClick={onClick}
        >
          {/* VIDEO THUMBNAIL (only if video exists) */}
          {job.videoUrl && (
            <div 
              className="relative w-full overflow-hidden"
              style={{
                height: '160px',
                borderRadius: '12px 12px 0 0',
                backgroundColor: `rgba(0, 0, 0, 0.2)`
              }}
            >
              {!imageError ? (
                <img
                  src={job.videoUrl}
                  alt={job.title}
                  className="w-full h-full object-cover"
                  onError={() => {
                    setImageError(true);
                  }}
                />
              ) : (
                /* Placeholder when thumbnail fails to load */
                <div 
                  className="w-full h-full flex flex-col items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.2)'
                  }}
                >
                  <VideoCamera className="w-8 h-8 text-white mb-2" weight="fill" />
                  <span className="text-white" style={{ fontSize: '12px' }}>Video Available</span>
                </div>
              )}
              
              {/* Play button overlay centered */}
              <div 
                className="absolute inset-0 flex items-center justify-center"
                style={{ pointerEvents: 'none' }}
              >
                <div 
                  className="rounded-full flex items-center justify-center"
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: 'rgba(0, 0, 0, 0.6)'
                  }}
                >
                  <Play className="w-4 h-4 text-white" weight="fill" />
                </div>
              </div>
            </div>
          )}

          {/* CARD CONTENT */}
          <div 
            style={{ 
              padding: '16px',
              borderRadius: job.videoUrl ? '0 0 12px 12px' : '12px'
            }}
          >
            {/* ROW 1: Title */}
            <div className="mb-3" style={{ marginBottom: '12px' }}>
              <h3 
                className="font-bold text-white" 
                style={{ fontSize: '18px' }}
              >
                {job.title}
              </h3>
            </div>

          {/* ROW 2: Description (2 lines max) */}
          <p 
            className="text-white/80 mb-3" 
            style={{ 
              fontSize: '14px',
              color: 'rgba(255, 255, 255, 0.8)',
              lineHeight: '1.4',
              maxHeight: '2.8em',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              marginBottom: '12px'
            }}
          >
            {job.description}
          </p>

          {/* ROW 3: Location, Time, Bids - evenly spaced */}
          <div 
            className="flex items-center justify-between mb-3 flex-wrap gap-2" 
            style={{ 
              fontSize: '12px',
              marginBottom: '12px'
            }}
          >
            <div className="flex items-center gap-1 text-white/80 flex-shrink-0">
              <MapPin className="w-3 h-3" />
              <span className="whitespace-nowrap">{job.address.city}, {job.address.state}</span>
            </div>
            <div className="flex items-center gap-1 text-white/80 flex-shrink-0">
              <Clock className="w-3 h-3" />
              <span className="whitespace-nowrap">{timeAgo}</span>
            </div>
            <div className="flex items-center gap-1 text-white/80 flex-shrink-0">
              <Users className="w-3 h-3" />
              <span className="whitespace-nowrap">{job.bids.length} bid{job.bids.length !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {/* ROW 4: Status Badge (left) + Budget (right) */}
          <div 
            className="flex items-center justify-between mb-3" 
            style={{ marginBottom: '12px' }}
          >
            {/* Left: Status badge */}
            <Badge 
              className={`${statusColor} text-white border-0 flex-shrink-0`}
              style={{ fontSize: '12px', padding: '4px 8px' }}
            >
              {urgencyStatus}
            </Badge>
            
            {/* Right: Budget */}
            <div className="text-right flex-shrink-0">
              <span className="text-white/80" style={{ fontSize: '12px' }}>Budget: </span>
              <span className="text-white font-bold" style={{ fontSize: '16px' }}>
                {formatBudget(job.estimatedCost || { min: 0, max: 0 })}
              </span>
            </div>
          </div>

            {/* ROW 5: Bid Job Button */}
            <PushableButton
              size="md"
              fullWidth
              onClick={(e) => {
                if (e) {
                  e.stopPropagation();
                }
                onClick();
              }}
              color="#ffffff"
              className="text-primary"
            >
              Bid Job
              <ArrowRight className="w-4 h-4 ml-2" />
            </PushableButton>
          </div>
        </Card>
      </motion.div>
    );
  }

  // Desktop layout (existing)
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15, delay: index * 0.01 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        className={`overflow-hidden cursor-pointer transition-all hover:border-primary/50 hover:shadow-md ${
          urgent ? 'border-destructive/50 bg-destructive/5' : ''
        }`}
        onClick={onClick}
      >
        {/* Video Thumbnail */}
        {!compact && (
          <div className="relative aspect-video bg-muted overflow-hidden">
            {job.videoUrl ? (
              <>
                {/* Video thumbnail */}
                <img
                  src={job.videoUrl}
                  alt={job.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback if image fails to load
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }} />
                
                {/* Small video badge in top-right corner */}
                {job.videoUrl && (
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
                
                {/* Contractor-posted sub-job badge */}
                {job.postedByContractor && (
                  <div 
                    className="absolute z-10 flex items-center gap-1 px-2 text-white"
                    style={{
                      top: '8px',
                      left: '8px',
                      height: '24px',
                      backgroundColor: 'rgba(0, 139, 248, 0.8)',
                      borderRadius: '4px',
                      fontSize: '11px'
                    }}
                  >
                    <Users className="w-3 h-3" weight="fill" />
                    <span>Sub-Job</span>
                  </div>
                )}
                
                <div className="absolute bottom-2 left-2 right-2">
                  <Badge className={getUrgencyColor(job.urgency)}>
                    {job.urgency === 'emergency' && <Warning className="w-3 h-3 mr-1" />}
                    {job.urgency.toUpperCase()}
                  </Badge>
                </div>
              </>
            ) : (
              /* Placeholder when no video */
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'var(--card)' }}>
                <div className="text-center">
                  <Badge className={getUrgencyColor(job.urgency)}>
                    {job.urgency === 'emergency' && <Warning className="w-3 h-3 mr-1" />}
                    {job.urgency.toUpperCase()}
                  </Badge>
                </div>
              </div>
            )}

            {/* Text overlay on video - three column layout */}
            <div className="absolute inset-x-0 bottom-0 p-4 pointer-events-none">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                {/* Column 1: Title + description */}
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-white truncate drop-shadow-md">
                    {job.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/90 line-clamp-2 drop-shadow-md">
                    {job.description}
                  </p>
                </div>

                {/* Column 2: Meta info */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/90">
                    <div className="flex items-center gap-1 min-w-0">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">
                        {job.address.city}, {job.address.state}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{job.laborHours || 0}h</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>
                        {job.bids.length} bid{job.bids.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Column 3: Budget + Bid button */}
                <div className="text-right space-y-2 pointer-events-auto">
                  <p className="text-[11px] text-white/80">Budget</p>
                  <p className="text-xl font-bold text-white drop-shadow-md">
                    {formatBudget(job.estimatedCost || { min: 0, max: 0 })}
                  </p>
                  <PushableButton
                    size="sm"
                    onClick={() => onClick()}
                    color="#008bf8"
                  >
                    Bid Job
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </PushableButton>
                </div>
              </div>
            </div>
            
            {/* Hover Overlay */}
            {isHovered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 flex items-center justify-center"
              >
                <PushableButton size="lg" onClick={() => onClick()} color="#008bf8">
                  View Details
                  <ArrowRight className="w-4 h-4 ml-2" />
                </PushableButton>
              </motion.div>
            )}
          </div>
        )}

        {/* Job Info (compact cards only) */}
        {compact && (
          <div className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-bold truncate text-base">{job.title}</h3>
                  {(job.urgency === 'urgent' || job.urgency === 'emergency') && (
                    <Badge className={getUrgencyColor(job.urgency)} variant="default">
                      {job.urgency === 'emergency' && <Warning className="w-3 h-3 mr-1" />}
                      {job.urgency}
                    </Badge>
                  )}
                </div>
                
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{job.address.city}, {job.address.state}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{job.laborHours || 0}h</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{job.bids.length} bid{job.bids.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-muted-foreground mb-1">Budget</p>
                <p className="font-bold text-xl">{formatBudget(job.estimatedCost || { min: 0, max: 0 })}</p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// Video Job Thumbnail Component - Seamless video-only display
interface VideoJobThumbnailProps {
  job: Job;
  onClick: () => void;
  index: number;
}

function VideoJobThumbnail({ job, onClick, index }: VideoJobThumbnailProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const getUrgencyBorderColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency':
        return '#ef4444';
      case 'urgent':
        return '#f59e0b';
      default:
        return 'transparent';
    }
  };

  const formatBudget = (cost: { min: number; max: number }) => {
    if (cost.max >= 1000000) {
      return `$${(cost.max / 1000000).toFixed(1)}M`;
    }
    if (cost.max >= 1000) {
      return `$${(cost.max / 1000).toFixed(0)}K`;
    }
    return `$${cost.max}`;
  };

  // Generate a gradient background based on job data for placeholder
  const generatePlaceholderGradient = () => {
    const colors = [
      ['#3b82f6', '#1d4ed8'], // blue
      ['#10b981', '#059669'], // green
      ['#f59e0b', '#d97706'], // amber
      ['#8b5cf6', '#7c3aed'], // purple
      ['#ef4444', '#dc2626'], // red
    ];
    const hash = job.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colorPair = colors[hash % colors.length];
    return `linear-gradient(135deg, ${colorPair[0]}, ${colorPair[1]})`;
  };

  // Use thumbnailUrl first, then videoUrl, then placeholder
  const imageUrl = job.thumbnailUrl || job.videoUrl;
  const hasImage = imageUrl && !imageError;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ 
        duration: 0.4, 
        delay: index * 0.03, 
        ease: [0.16, 1, 0.3, 1],
        type: 'spring',
        stiffness: 100,
        damping: 15
      }}
      whileHover={{ 
        scale: 1.05,
        y: 0,
        transition: { 
          duration: 0.2, 
          ease: [0.16, 1, 0.3, 1],
          type: 'spring',
          stiffness: 300,
          damping: 20
        }
      }}
      whileTap={{ scale: 0.95, y: 0 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative aspect-video cursor-pointer overflow-hidden"
      style={{
        border: job.urgency === 'emergency' || job.urgency === 'urgent' ? `2px solid ${getUrgencyBorderColor(job.urgency)}` : 'none',
        boxShadow: 'none',
        borderRadius: '0',
        willChange: 'transform, opacity',
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
        perspective: '1000px',
        transformStyle: 'preserve-3d',
      }}
      onClick={onClick}
    >
      {hasImage ? (
        <>
          <motion.img
            src={imageUrl}
            alt={job.title}
            className="w-full h-full object-cover"
            initial={{ scale: 1 }}
            animate={{ scale: isHovered ? 1.08 : 1 }}
            transition={{ 
              duration: 0.12, 
              ease: [0.16, 1, 0.3, 1],
              type: 'tween'
            }}
            onLoad={() => setIsLoaded(true)}
            onError={() => setImageError(true)}
            style={{ 
              willChange: 'transform',
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
            }}
            loading="lazy"
          />
          
          {/* Ultra-smooth overlay transition */}
          <motion.div 
            className="absolute inset-0 bg-black/20"
            animate={{ opacity: isHovered ? 0 : 1 }}
            transition={{ 
              duration: 0.1, 
              ease: [0.16, 1, 0.3, 1],
              type: 'tween'
            }}
            style={{
              willChange: 'opacity',
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
            }}
          />
          
          {/* Ultra-smooth play button animation */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ scale: 0.85, opacity: 0.6 }}
              animate={{ 
                scale: isHovered ? 1.1 : 0.85, 
                opacity: isHovered ? 1 : 0.6 
              }}
              transition={{ 
                duration: 0.08, 
                ease: [0.16, 1, 0.3, 1],
                type: 'tween'
              }}
              className="w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm"
              style={{ 
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                willChange: 'transform, opacity',
                transform: 'translateZ(0)',
                backfaceVisibility: 'hidden',
              }}
            >
              <motion.div
                animate={{ x: isHovered ? 2 : 0 }}
                transition={{ 
                  duration: 0.08, 
                  ease: [0.16, 1, 0.3, 1],
                  type: 'tween'
                }}
                style={{
                  willChange: 'transform',
                  transform: 'translateZ(0)',
                }}
              >
                <Play className="w-6 h-6 text-white" weight="fill" />
              </motion.div>
            </motion.div>
          </div>

          {/* Ultra-fast urgency badge animation */}
          {(job.urgency === 'emergency' || job.urgency === 'urgent') && (
            <motion.div 
              className="absolute top-2 left-2"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ 
                delay: index * 0.008 + 0.05, 
                duration: 0.1,
                ease: [0.16, 1, 0.3, 1],
                type: 'tween'
              }}
              style={{
                willChange: 'transform, opacity',
                transform: 'translateZ(0)',
                backfaceVisibility: 'hidden',
              }}
            >
              <Badge 
                className="text-xs px-2 py-0.5 border-0"
                style={{ 
                  backgroundColor: getUrgencyBorderColor(job.urgency),
                  color: '#ffffff'
                }}
              >
                {job.urgency.toUpperCase()}
              </Badge>
            </motion.div>
          )}

          {/* Ultra-fast budget overlay slide-up */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ 
                  duration: 0.1, 
                  ease: [0.16, 1, 0.3, 1],
                  type: 'tween'
                }}
                className="absolute bottom-0 left-0 right-0 p-3"
                style={{ 
                  background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                  willChange: 'transform, opacity',
                  transform: 'translateZ(0)',
                  backfaceVisibility: 'hidden',
                }}
              >
                <motion.p 
                  className="text-white text-sm font-bold truncate"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ 
                    delay: 0.02,
                    duration: 0.08,
                    ease: [0.16, 1, 0.3, 1],
                    type: 'tween'
                  }}
                  style={{ willChange: 'opacity' }}
                >
                  {job.title}
                </motion.p>
                <motion.p 
                  className="text-white/90 text-xs mt-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ 
                    delay: 0.04,
                    duration: 0.08,
                    ease: [0.16, 1, 0.3, 1],
                    type: 'tween'
                  }}
                  style={{ willChange: 'opacity' }}
                >
                  {formatBudget(job.estimatedCost || { min: 0, max: 0 })}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        // Placeholder with ultra-fast animations
        <motion.div 
          className="w-full h-full flex flex-col items-center justify-center relative"
          style={{ 
            background: generatePlaceholderGradient(),
            willChange: 'transform',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
          }}
          animate={{ 
            backgroundPosition: isHovered ? ['0% 0%', '100% 100%'] : '0% 0%'
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            repeatType: 'reverse',
            ease: 'linear'
          }}
        >
          {/* Ultra-fast overlay transition */}
          <motion.div 
            className="absolute inset-0 bg-black/30"
            animate={{ opacity: isHovered ? 0.2 : 0.3 }}
            transition={{ 
              duration: 0.08,
              ease: [0.16, 1, 0.3, 1],
              type: 'tween'
            }}
            style={{
              willChange: 'opacity',
              transform: 'translateZ(0)',
            }}
          />
          
          {/* Content with ultra-smooth animations */}
          <motion.div 
            className="relative z-10 flex flex-col items-center justify-center p-4 text-center"
            animate={{ scale: isHovered ? 1.05 : 1 }}
            transition={{ 
              duration: 0.1, 
              ease: [0.16, 1, 0.3, 1],
              type: 'tween'
            }}
            style={{
              willChange: 'transform',
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
            }}
          >
            <motion.div
              animate={{ rotate: isHovered ? 5 : 0 }}
              transition={{ 
                duration: 0.12, 
                ease: [0.16, 1, 0.3, 1],
                type: 'tween'
              }}
              style={{
                willChange: 'transform',
                transform: 'translateZ(0)',
              }}
            >
              <VideoCamera className="w-10 h-10 mb-2 text-white" weight="duotone" />
            </motion.div>
            <motion.p 
              className="text-white text-sm font-bold mb-1 line-clamp-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ 
                delay: index * 0.008, 
                duration: 0.1,
                ease: [0.16, 1, 0.3, 1],
                type: 'tween'
              }}
              style={{ willChange: 'transform, opacity' }}
            >
              {job.title}
            </motion.p>
            <motion.p 
              className="text-white/90 text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ 
                delay: index * 0.008 + 0.05, 
                duration: 0.1,
                ease: [0.16, 1, 0.3, 1],
                type: 'tween'
              }}
              style={{ willChange: 'opacity' }}
            >
              {formatBudget(job.estimatedCost || { min: 0, max: 0 })}
            </motion.p>
            {job.address && (
              <motion.p 
                className="text-white/80 text-xs mt-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ 
                  delay: index * 0.008 + 0.08, 
                  duration: 0.1,
                  ease: [0.16, 1, 0.3, 1],
                  type: 'tween'
                }}
                style={{ willChange: 'opacity' }}
              >
                {job.address.city}, {job.address.state}
              </motion.p>
            )}
          </motion.div>

          {/* Ultra-fast urgency badge on placeholder */}
          {(job.urgency === 'emergency' || job.urgency === 'urgent') && (
            <motion.div 
              className="absolute top-2 left-2 z-10"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ 
                delay: index * 0.008 + 0.1, 
                duration: 0.1,
                ease: [0.16, 1, 0.3, 1],
                type: 'tween'
              }}
              style={{
                willChange: 'transform, opacity',
                transform: 'translateZ(0)',
                backfaceVisibility: 'hidden',
              }}
            >
              <Badge 
                className="text-xs px-2 py-0.5 border-0"
                style={{ 
                  backgroundColor: getUrgencyBorderColor(job.urgency),
                  color: '#ffffff'
                }}
              >
                {job.urgency.toUpperCase()}
              </Badge>
            </motion.div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

