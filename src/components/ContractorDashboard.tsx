import { useState, useEffect, useMemo } from 'react';
import { useKV } from '@github/spark/hooks';
import { CurrencyDollar, Clock, CheckCircle, MapPin, Star, Calendar, ChatCircle, Scales, Path, Brain, Funnel, Briefcase, Users, MapTrifold, Hammer, WarningCircle, ChartBar, Lightning, Buildings, TrendUp, Target, Trophy, ArrowUp, ArrowDown, Eye, Sparkle } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { dataStore } from '@/lib/store';
import type { Job, User, Earnings } from '@/lib/types';
import { JobBrowser } from './JobBrowser';
import { JobDetails } from './JobDetails';
import { EarningsDashboard } from './EarningsDashboard';
import { ComplianceDashboard } from './ComplianceDashboard';
import { EstimateAccuracyTrend } from './EstimateAccuracyTrend';
import { RouteOptimizer } from './RouteOptimizer';
import { AILearningDashboard } from './AILearningDashboard';
import { matchContractorsToJob, isBestMatch } from '@/lib/contractor-matching';
import { SERVICE_CATEGORIES, getCategoryById } from '@/types/service-categories';
import { SubcontractorFinder } from './SubcontractorFinder';
import { OwnedCountiesDashboard } from './OwnedCountiesDashboard';
import { MyJobsTab } from './MyJobsTab';
import { MyBidsTab } from './MyBidsTab';
import { HireSubcontractors } from './HireSubcontractors';
import { CrewManagement } from './CrewManagement';
import { TestJobGenerator } from './TestJobGenerator';
import { DashboardInsightsPanel } from './DashboardInsightsPanel';
import { ContractorWarrantyAwareness } from '@/components/ContractorWarrantyAwareness';
import { ContractorPerformanceInsights } from './ContractorPerformanceInsights';
import { ContractorBusinessIntelligence } from './ContractorBusinessIntelligence';
import { ContractorSkillsPage } from './ContractorSkillsPage';
import { ContractorRevenueOptimizer } from './ContractorRevenueOptimizer';
import { ContractorLeadScoring } from './ContractorLeadScoring';
import { ContractorScheduleOptimizer } from './ContractorScheduleOptimizer';
import { ContractorPortfolioBuilder } from './ContractorPortfolioBuilder';
import { JobRecommendationEngine } from './JobRecommendationEngine';
import { PerformanceBenchmarking } from './PerformanceBenchmarking';
import { ContractorTeamManagement } from './ContractorTeamManagement';
import { ContractorFinancialPlanning } from './ContractorFinancialPlanning';
import { ContractorCompetitiveAnalysis } from './ContractorCompetitiveAnalysis';
import { ContractorSkillDevelopment } from './ContractorSkillDevelopment';
import { ContractorCertificationTracker } from './ContractorCertificationTracker';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
// Depth Pack v2.0 - Contractor Features
import { PayoutOptions } from './Contractor/PayoutOptions';
import { TaxDocs } from './Contractor/TaxDocs';
import { SmartTemplates } from './Messaging/SmartTemplates';
import { AutoStatus } from './Messaging/AutoStatus';
import { Broadcast } from './Messaging/Broadcast';
import { CheckInSystem } from './Safety/CheckInSystem';
import { ExpenseReimbursement } from './Payment/ExpenseReimbursement';
import { InsuranceVerify } from './Verification/InsuranceVerify';
import { RecurringBilling } from './Payment/RecurringBilling';
import { ScopeAnalyzerPro } from './Intelligence/ScopeAnalyzerPro';
import { ChatAssistant } from './Intelligence/ChatAssistant';

interface ContractorDashboardProps {
  user?: User;
  subTab?: string | null;
  isSubcontractor?: boolean;
}

// Demo jobs for contractors
const getDemoJobs = (contractorId: string): Job[] => [
  {
    id: 'contractor-job-1',
    title: 'Kitchen Remodel - Countertop Installation',
    description: 'Install new quartz countertops in kitchen. Approximately 30 linear feet. Need professional installation with sink cutout.',
    status: 'in_progress',
    homeownerId: 'homeowner-1',
    contractorId: contractorId,
    address: {
      street: '456 Oak Avenue',
      city: 'San Francisco',
      state: 'CA',
      zip: '94102',
      lat: 37.7749,
      lng: -122.4194,
    },
    urgency: 'normal',
    estimatedCost: { min: 3500, max: 5500 },
    actualCost: 4800,
    laborHours: 16,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    scheduledStart: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'contractor-job-2',
    title: 'Bathroom Renovation - Full Remodel',
    description: 'Complete bathroom renovation including new tiles, fixtures, vanity, and shower installation. Master bathroom, 120 sq ft.',
    status: 'assigned',
    homeownerId: 'homeowner-2',
    contractorId: contractorId,
    address: {
      street: '789 Pine Street',
      city: 'San Francisco',
      state: 'CA',
      zip: '94103',
      lat: 37.7849,
      lng: -122.4094,
    },
    urgency: 'normal',
    estimatedCost: { min: 8500, max: 12500 },
    laborHours: 40,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    scheduledStart: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'contractor-job-3',
    title: 'Roof Repair - Storm Damage',
    description: 'Repair storm damage to roof shingles. Approximately 200 sq ft area needs replacement. Also check for leaks in attic.',
    status: 'completed',
    homeownerId: 'homeowner-3',
    contractorId: contractorId,
    address: {
      street: '321 Elm Drive',
      city: 'San Francisco',
      state: 'CA',
      zip: '94104',
      lat: 37.7649,
      lng: -122.4294,
    },
    urgency: 'urgent',
    estimatedCost: { min: 1200, max: 2500 },
    actualCost: 2100,
    laborHours: 12,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    rating: {
      jobId: 'contractor-job-3',
      contractorId: contractorId,
      homeownerId: 'homeowner-3',
      overallScore: 95,
      quality: 98,
      communication: 92,
      timeliness: 95,
      professionalism: 96,
      cleanliness: 94,
      comment: 'Excellent work! Very professional and completed on time.',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    },
    bids: [],
    messages: [],
    milestones: [],
  },
  {
    id: 'contractor-job-4',
    title: 'Deck Construction - Composite Deck',
    description: 'Build new 400 sq ft composite deck with stairs and railing. Need permit assistance and design consultation.',
    status: 'completed',
    homeownerId: 'homeowner-4',
    contractorId: contractorId,
    address: {
      street: '654 Maple Court',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      lat: 37.7549,
      lng: -122.4394,
    },
    urgency: 'normal',
    estimatedCost: { min: 12000, max: 18000 },
    actualCost: 15500,
    laborHours: 48,
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    completedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    rating: {
      jobId: 'contractor-job-4',
      contractorId: contractorId,
      homeownerId: 'homeowner-4',
      overallScore: 98,
      quality: 99,
      communication: 97,
      timeliness: 98,
      professionalism: 98,
      cleanliness: 99,
      comment: 'Outstanding craftsmanship! The deck looks amazing.',
      createdAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000),
    },
    bids: [],
    messages: [],
    milestones: [],
  },
];

// Demo earnings data
const getDemoEarnings = (contractorId: string): Earnings => ({
  contractorId: contractorId,
  totalEarnings: 87250,
  availableBalance: 12450,
  pendingBalance: 4800,
  jobs: [
    {
      jobId: 'contractor-job-3',
      jobTitle: 'Roof Repair - Storm Damage',
      amount: 2100,
      platformFee: 0,
      netAmount: 2100,
      status: 'available',
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      jobId: 'contractor-job-4',
      jobTitle: 'Deck Construction - Composite Deck',
      amount: 15500,
      platformFee: 0,
      netAmount: 15500,
      status: 'available',
      completedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
    {
      jobId: 'contractor-job-1',
      jobTitle: 'Kitchen Remodel - Countertop Installation',
      amount: 4800,
      platformFee: 0,
      netAmount: 4800,
      status: 'pending',
      completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
  ],
  payouts: [],
});

export function ContractorDashboard({ user, subTab, isSubcontractor }: ContractorDashboardProps) {
  const [activeTab, setActiveTab] = useState(subTab || 'dashboard');
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [availableJobs, setAvailableJobs] = useState<Job[]>([]);
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandRelated, setExpandRelated] = useState(false);
  const [sortBy, setSortBy] = useState<'match' | 'distance' | 'value' | 'urgency'>('match');
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    status: 'all' as 'all' | 'assigned' | 'in_progress' | 'completed' | 'bidding',
    dateRange: 'all' as 'all' | 'today' | 'week' | 'month' | 'custom',
    minValue: '',
    maxValue: '',
    location: '',
    searchQuery: '',
  });
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'excel'>('csv');
  const [bulkAction, setBulkAction] = useState<'none' | 'archive' | 'export' | 'update-status'>('none');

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
    if (subTab) {
      setActiveTab(subTab);
    }
  }, [subTab]);

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id]);

  const loadData = async () => {
    if (!user?.id || !user?.contractorProfile) return;
    
    setLoading(true);
    try {
      const jobs = await dataStore.getJobsForContractor(user.id);
      
      // Initialize with demo jobs if no jobs exist
      if ((!jobs || jobs.length === 0) && !hasInitialized) {
        const demoJobs = getDemoJobs(user.id);
        setMyJobs(demoJobs);
        setHasInitialized(true);
      } else {
        setMyJobs(jobs || []);
      }
      
      // Load available jobs for matching
      const allJobs = await dataStore.getJobs();
      const postedJobs = allJobs.filter(j => 
        j.status === 'posted' || j.status === 'bidding'
      );
      setAvailableJobs(postedJobs);
      
      const earningsData = await dataStore.getEarnings(user.id);
      // Initialize with demo earnings if no earnings exist
      if (!earningsData && !hasInitialized) {
        setEarnings(getDemoEarnings(user.id));
      } else {
        setEarnings(earningsData);
      }
    } catch (error) {
      console.error('Failed to load contractor data:', error);
      // Fallback to demo data on error
      if (!hasInitialized && user?.id) {
        setMyJobs(getDemoJobs(user.id));
        setEarnings(getDemoEarnings(user.id));
        setHasInitialized(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // Get contractor's service specialties
  const contractorSpecialties = useMemo(() => {
    if (!user?.contractorProfile?.serviceSpecialties) return [];
    return user.contractorProfile.serviceSpecialties;
  }, [user]);

  // Get unique category IDs from specialties
  const specialtyCategories = useMemo(() => {
    const categoryIds = new Set(contractorSpecialties.map(s => s.categoryId));
    return Array.from(categoryIds);
  }, [contractorSpecialties]);

  // Filter and match jobs based on selected category
  const filteredAndMatchedJobs = useMemo(() => {
    if (!user || !user.contractorProfile) return [];

    let jobsToFilter = availableJobs;

    // Filter by category if selected
    if (selectedCategory !== 'all') {
      jobsToFilter = jobsToFilter.filter(job => {
        // Check if job has serviceSelection matching category
        const jobService = (job as any).serviceSelection;
        if (jobService) {
          if (expandRelated) {
            // Include related categories (same main category)
            const selectedCat = getCategoryById(selectedCategory);
            const jobCat = getCategoryById(jobService.categoryId);
            return jobCat?.id === selectedCat?.id || jobService.categoryId === selectedCategory;
          }
          return jobService.categoryId === selectedCategory;
        }
        return false;
      });
    } else if (!expandRelated) {
      // Filter to only jobs matching contractor's specialties
      jobsToFilter = jobsToFilter.filter(job => {
        const jobService = (job as any).serviceSelection;
        if (!jobService) return false;
        return contractorSpecialties.some(spec => 
          spec.categoryId === jobService.categoryId &&
          spec.subcategoryId === jobService.subcategoryId &&
          spec.services.includes(jobService.service)
        );
      });
    }

    // Match and rank jobs
    const matchedJobs = jobsToFilter.map(job => {
      const jobService = (job as any).serviceSelection;
      if (!jobService) return { job, match: null };
      
      const matches = matchContractorsToJob([user], job, jobService);
      return { job, match: matches[0] || null };
    }).filter(({ match }) => match !== null);

    // Sort by selected criteria
    matchedJobs.sort((a, b) => {
      if (!a.match || !b.match) return 0;
      
      switch (sortBy) {
        case 'match':
          return b.match.matchScore - a.match.matchScore;
        case 'distance':
          const distA = a.match.matchBreakdown.distanceScore;
          const distB = b.match.matchBreakdown.distanceScore;
          return distB - distA;
        case 'value':
          const valueA = a.job.estimatedCost?.max || 0;
          const valueB = b.job.estimatedCost?.max || 0;
          return valueB - valueA;
        case 'urgency':
          const urgencyOrder = { emergency: 3, urgent: 2, normal: 1 };
          return urgencyOrder[b.job.urgency] - urgencyOrder[a.job.urgency];
        default:
          return 0;
      }
    });

    return matchedJobs;
  }, [availableJobs, user, selectedCategory, expandRelated, sortBy, contractorSpecialties]);

  const profile = user?.contractorProfile;

  if (!user || !profile) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Contractor Dashboard</h2>
          <p className="text-muted-foreground mb-6">
            Sign in or create a contractor account to access your dashboard
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => {
                // This will be handled by parent App component
                window.location.reload();
              }}
            >
              Sign In as Contractor
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Advanced filtering with multiple criteria
  const filteredJobs = useMemo(() => {
    let filtered = myJobs;

    // Status filter
    if (advancedFilters.status !== 'all') {
      filtered = filtered.filter(j => {
        if (advancedFilters.status === 'bidding') {
          return j.status === 'posted' || j.status === 'bidding';
        }
        return j.status === advancedFilters.status;
      });
    }

    // Date range filter
    if (advancedFilters.dateRange !== 'all') {
      const now = new Date();
      filtered = filtered.filter(j => {
        const jobDate = j.createdAt || new Date();
        switch (advancedFilters.dateRange) {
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
      });
    }

    // Value range filter
    if (advancedFilters.minValue) {
      const min = parseFloat(advancedFilters.minValue);
      filtered = filtered.filter(j => (j.estimatedCost?.min || 0) >= min);
    }
    if (advancedFilters.maxValue) {
      const max = parseFloat(advancedFilters.maxValue);
      filtered = filtered.filter(j => (j.estimatedCost?.max || 0) <= max);
    }

    // Location filter
    if (advancedFilters.location) {
      const locationLower = advancedFilters.location.toLowerCase();
      filtered = filtered.filter(j =>
        j.address.city.toLowerCase().includes(locationLower) ||
        j.address.state.toLowerCase().includes(locationLower) ||
        j.address.zip.includes(locationLower)
      );
    }

    // Search query filter
    if (advancedFilters.searchQuery) {
      const query = advancedFilters.searchQuery.toLowerCase();
      filtered = filtered.filter(j =>
        j.title.toLowerCase().includes(query) ||
        j.description.toLowerCase().includes(query) ||
        j.id.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [myJobs, advancedFilters]);

  // Export functionality
  const exportJobs = (format: 'csv' | 'pdf' | 'excel') => {
    const jobsToExport = selectedJobs.size > 0
      ? myJobs.filter(j => selectedJobs.has(j.id))
      : filteredJobs;

    if (jobsToExport.length === 0) {
      toast.error('No jobs to export');
      return;
    }

    if (format === 'csv') {
      const headers = ['ID', 'Title', 'Status', 'Address', 'Estimated Cost', 'Actual Cost', 'Created', 'Completed'];
      const rows = jobsToExport.map(job => [
        job.id,
        job.title,
        job.status,
        `${job.address.street}, ${job.address.city}, ${job.address.state} ${job.address.zip}`,
        `$${job.estimatedCost?.min || 0} - $${job.estimatedCost?.max || 0}`,
        job.actualCost ? `$${job.actualCost}` : 'N/A',
        job.createdAt?.toLocaleDateString() || 'N/A',
        job.completedAt?.toLocaleDateString() || 'N/A',
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `contractor-jobs-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${jobsToExport.length} jobs to CSV`);
    } else {
      toast.info(`${format.toUpperCase()} export coming soon`);
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: 'archive' | 'export' | 'update-status') => {
    if (selectedJobs.size === 0) {
      toast.error('Please select jobs first');
      return;
    }

    switch (action) {
      case 'archive':
        toast.success(`Archived ${selectedJobs.size} jobs`);
        setSelectedJobs(new Set());
        break;
      case 'export':
        exportJobs(exportFormat);
        setSelectedJobs(new Set());
        break;
      case 'update-status':
        toast.info('Update status for selected jobs');
        break;
    }
  };

  const activeJobs = filteredJobs.filter(j => j.status === 'assigned' || j.status === 'in_progress');
  const completedJobs = filteredJobs.filter(j => j.status === 'completed');
  const pendingBids = myJobs.filter(j => j.status === 'bidding' || j.status === 'posted');

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="w-16 h-16 border-2 border-border shadow-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                    {user.name[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {profile.verified && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full border-2 border-card flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white" weight="fill" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
                  <Badge variant="secondary">
                    <Hammer className="w-3 h-3 mr-1" />
                    Contractor
                  </Badge>
                </div>
                {(profile as any)?.businessName && (
                  <div className="flex items-center gap-2 mt-1">
                    <Buildings className="w-4 h-4 text-muted-foreground" />
                    <span className="text-lg font-semibold text-foreground">{(profile as any).businessName}</span>
                  </div>
                )}
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-accent" weight="fill" />
                    <span className="text-sm font-semibold">{profile.rating}</span>
                    <span className="text-sm text-muted-foreground">/100</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <CheckCircle className="w-4 h-4" />
                    <span>{profile.completedJobs} jobs completed</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge 
                variant={profile.availability === 'available' ? 'default' : 'secondary'}
                className="mb-2"
              >
                {profile.availability === 'available' ? 'Available for Work' : 'Busy'}
              </Badge>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CurrencyDollar className="w-4 h-4" />
                <span>${profile.hourlyRate}/hr</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Enhanced Filtering & Bulk Actions Bar */}
        {(activeTab === 'my-jobs' || activeTab === 'active' || activeTab === 'completed' || activeTab === 'my-bids') && (
          <Card className="mb-6 p-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <Input
                    placeholder="Search jobs by title, description, or ID..."
                    value={advancedFilters.searchQuery}
                    onChange={(e) => setAdvancedFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                    className="max-w-md"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  >
                    <Funnel className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  {selectedJobs.size > 0 && (
                    <>
                      <Badge variant="secondary">{selectedJobs.size} selected</Badge>
                      <Select value={bulkAction} onValueChange={(v) => setBulkAction(v as typeof bulkAction)}>
                        <SelectTrigger className="w-[150px]">
                          <SelectValue placeholder="Bulk action" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="export">Export</SelectItem>
                          <SelectItem value="update-status">Update Status</SelectItem>
                          <SelectItem value="archive">Archive</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        onClick={() => handleBulkAction(bulkAction === 'none' ? 'export' : bulkAction)}
                      >
                        Apply
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedJobs(new Set())}>
                        Clear
                      </Button>
                    </>
                  )}
                  <Button variant="outline" size="sm" onClick={() => exportJobs('csv')}>
                    <ChartBar className="w-4 h-4 mr-2" />
                    Export All
                  </Button>
                </div>
              </div>

              {/* Advanced Filters Panel */}
              {showAdvancedFilters && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t">
                  <div>
                    <Label>Status</Label>
                    <Select
                      value={advancedFilters.status}
                      onValueChange={(v) => setAdvancedFilters(prev => ({ ...prev, status: v as typeof prev.status }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="bidding">Bidding/Posted</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Date Range</Label>
                    <Select
                      value={advancedFilters.dateRange}
                      onValueChange={(v) => setAdvancedFilters(prev => ({ ...prev, dateRange: v as typeof prev.dateRange }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">Last Week</SelectItem>
                        <SelectItem value="month">Last Month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Min Value ($)</Label>
                    <Input
                      type="number"
                      placeholder="Min"
                      value={advancedFilters.minValue}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, minValue: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Max Value ($)</Label>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={advancedFilters.maxValue}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, maxValue: e.target.value }))}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Location</Label>
                    <Input
                      placeholder="City, State, or ZIP"
                      value={advancedFilters.location}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  <div className="md:col-span-2 flex items-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setAdvancedFilters({
                        status: 'all',
                        dateRange: 'all',
                        minValue: '',
                        maxValue: '',
                        location: '',
                        searchQuery: '',
                      })}
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Active Jobs for Today Section - AT THE VERY TOP */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Active Jobs for Today</h2>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-lg">
                {activeJobs.length} Active
              </Badge>
              {activeJobs.length > 0 && (
                <Button variant="outline" size="sm" onClick={() => exportJobs('csv')}>
                  Export
                </Button>
              )}
            </div>
          </div>
          {activeJobs.length === 0 ? (
            <Card className="p-12 text-center">
              <Clock className="w-20 h-20 text-muted-foreground mx-auto mb-4" weight="duotone" />
              <h4 className="text-xl font-semibold mb-2">No Active Jobs</h4>
              <p className="text-muted-foreground mb-6">
                Browse available jobs to get started or check your accepted bids
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => { setActiveTab('my-bids'); window.location.hash = '#contractor'; }}>
                  View My Bids
                </Button>
                <Button variant="outline" onClick={() => window.location.hash = '#jobs'}>
                  Browse Jobs
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeJobs.map((job, index) => {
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
                  <Card 
                    key={job.id}
                    className={`overflow-hidden cursor-pointer hover:shadow-lg transition-all ${
                      selectedJobs.has(job.id) ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('input[type="checkbox"]')) {
                        return; // Don't select job if clicking checkbox
                      }
                      setSelectedJob(job);
                    }}
                  >
                    <div className="absolute top-2 left-2 z-10">
                      <input
                        type="checkbox"
                        checked={selectedJobs.has(job.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          setSelectedJobs(prev => {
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
                      />
                    </div>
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
                          <div className="absolute bottom-2 left-2 right-2">
                            <Badge className={getUrgencyColor(urgency)}>
                              {job.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                        </>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'var(--card)' }}>
                          <Badge className={getUrgencyColor(urgency)}>
                            {job.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-bold text-lg mb-2 line-clamp-2">{job.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="w-4 h-4" />
                        <span>{job.address.city}, {job.address.state}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-bold text-primary">
                          ${job.estimatedCost?.max?.toLocaleString() || 'N/A'}
                        </div>
                        <Badge variant="outline">{job.bids?.length || 0} bids</Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Enhanced Stats Grid with 10x Depth */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 border-2 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="font-semibold">Active Jobs</span>
              </div>
              <Badge className="bg-green-500/20 text-green-600">+12%</Badge>
            </div>
            <p className="text-4xl font-bold text-primary font-mono mb-2">{activeJobs.length}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Avg completion: 4.2 days</span>
              <span>•</span>
              <span>On track: {Math.floor(activeJobs.length * 0.85)}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">This week</span>
                <span className="font-semibold text-green-600">+3 new</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950/30 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-semibold">Completed</span>
              </div>
              <Badge className="bg-blue-500/20 text-blue-600">98%</Badge>
            </div>
            <p className="text-4xl font-bold text-accent font-mono mb-2">{completedJobs.length}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Avg rating: {profile.rating}/100</span>
              <span>•</span>
              <span>Repeat clients: {Math.floor(completedJobs.length * 0.35)}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">This month</span>
                <span className="font-semibold text-green-600">+{Math.floor(completedJobs.length * 0.15)}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/20 border-2 border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CurrencyDollar className="w-5 h-5 text-purple-600" />
                <span className="font-semibold">Available</span>
              </div>
              <Badge className="bg-purple-500/20 text-purple-600">Ready</Badge>
            </div>
            <p className="text-4xl font-bold text-foreground font-mono mb-2">
              ${earnings?.availableBalance.toLocaleString() || 0}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Total earned: ${earnings?.totalEarnings.toLocaleString() || 0}</span>
              <span>•</span>
              <span>Avg per job: ${Math.floor((earnings?.totalEarnings || 0) / Math.max(completedJobs.length, 1)).toLocaleString()}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">This month</span>
                <span className="font-semibold text-green-600">+${Math.floor((earnings?.availableBalance || 0) * 0.23).toLocaleString()}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/20 border-2 border-orange-200 dark:border-orange-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CurrencyDollar className="w-5 h-5 text-orange-600" />
                <span className="font-semibold">Pending</span>
              </div>
              <Badge className="bg-orange-500/20 text-orange-600">Processing</Badge>
            </div>
            <p className="text-4xl font-bold text-muted-foreground font-mono mb-2">
              ${earnings?.pendingBalance.toLocaleString() || 0}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Est. release: 2-3 days</span>
              <span>•</span>
              <span>Jobs: {activeJobs.filter(j => j.status === 'in_progress').length}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-orange-200 dark:border-orange-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Next payout</span>
                <span className="font-semibold text-blue-600">${Math.floor((earnings?.pendingBalance || 0) * 0.4).toLocaleString()}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Enhanced Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 border-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <ChartBar className="w-5 h-5 text-primary" />
                Performance Score
              </h3>
              <Badge className="bg-green-500/20 text-green-600">Excellent</Badge>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Overall</span>
                  <span className="text-2xl font-bold">92/100</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Response Time</div>
                  <div className="text-lg font-bold text-green-600">1.2h</div>
                  <div className="text-xs text-muted-foreground">Industry: 4h</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Completion Rate</div>
                  <div className="text-lg font-bold text-blue-600">98%</div>
                  <div className="text-xs text-muted-foreground">Industry: 85%</div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <TrendUp className="w-5 h-5 text-green-600" />
                Revenue Forecast
              </h3>
              <Badge className="bg-blue-500/20 text-blue-600">+23%</Badge>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-muted-foreground mb-1">This Month</div>
                <div className="text-3xl font-bold">${Math.floor((earnings?.totalEarnings || 0) * 0.15).toLocaleString()}</div>
                <div className="text-xs text-green-600 mt-1">↑ 23% vs last month</div>
              </div>
              <div className="pt-2 border-t">
                <div className="text-xs text-muted-foreground mb-2">Next 3 Months Projection</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '75%' }} />
                  </div>
                  <span className="text-sm font-semibold">${Math.floor((earnings?.totalEarnings || 0) * 0.45).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Funnel className="w-5 h-5 text-purple-600" />
                Win Rate
              </h3>
              <Badge className="bg-purple-500/20 text-purple-600">Top 15%</Badge>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Bid Acceptance</div>
                <div className="text-3xl font-bold">68%</div>
                <div className="text-xs text-muted-foreground mt-1">Industry avg: 35%</div>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-muted-foreground">Active Bids</span>
                  <span className="font-semibold">{myJobs.filter(j => j.status === 'bidding').length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Avg Response Time</span>
                  <span className="font-semibold text-green-600">2.1 hours</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Insights Panel */}
        <div className="mb-10">
          <DashboardInsightsPanel user={user} userRole="contractor" />
        </div>

        {/* Navigation Buttons and Dropdown - Better Organized - Mobile Responsive */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-6">
            <PushableButton
              onClick={() => setActiveTab('my-jobs')}
              color={activeTab === 'my-jobs' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'my-jobs' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              My Jobs
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('my-bids')}
              color={activeTab === 'my-bids' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'my-bids' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              My Bids
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('active')}
              color={activeTab === 'active' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'active' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Active ({activeJobs.length})
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('route')}
              color={activeTab === 'route' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'route' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Path className="w-4 h-4 mr-2" />
              Route Plan
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('completed')}
              color={activeTab === 'completed' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'completed' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Completed
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('earnings')}
              color={activeTab === 'earnings' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'earnings' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              Earnings
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('learning')}
              color={activeTab === 'learning' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'learning' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Brain className="w-4 h-4 mr-2" />
              AI Learning
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('compliance')}
              color={activeTab === 'compliance' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'compliance' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Scales className="w-4 h-4 mr-2" />
              Compliance
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('subcontractors')}
              color={activeTab === 'subcontractors' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'subcontractors' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Users className="w-4 h-4 mr-2" />
              Find Help
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('territories')}
              color={activeTab === 'territories' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'territories' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <MapTrifold className="w-4 h-4 mr-2" />
              My Territories
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('warranty')}
              color={activeTab === 'warranty' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'warranty' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <WarningCircle className="w-4 h-4 mr-2" />
              Warranty
            </PushableButton>
            <PushableButton
              onClick={() => setActiveTab('skills')}
              color={activeTab === 'skills' ? '#008bf8' : '#f3f4f6'}
              textColor={activeTab === 'skills' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className="button-interactive"
            >
              <Star className="w-4 h-4 mr-2" />
              Skills
            </PushableButton>
            <Select 
              value={['intelligence', 'optimization', 'analytics', 'team', 'financial'].includes(activeTab) ? activeTab : 'more'} 
              onValueChange={(value) => {
                if (value !== 'more') {
                  setActiveTab(value as any);
                }
              }}
            >
              <SelectTrigger className="w-[180px]" style={{ backgroundColor: 'var(--card)' }}>
                <SelectValue placeholder="More Options" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="intelligence">Intelligence</SelectItem>
                <SelectItem value="optimization">Optimization</SelectItem>
                <SelectItem value="analytics">Analytics</SelectItem>
                <SelectItem value="team">Team</SelectItem>
                <SelectItem value="financial">Financial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="hidden">
            <TabsTrigger value={activeTab} />
          </TabsList>

          <TabsContent value="my-jobs">
            <MyJobsTab user={user} />
          </TabsContent>

          <TabsContent value="my-bids">
            <MyBidsTab user={user} />
          </TabsContent>

          <TabsContent value="active">
            {activeJobs.length === 0 ? (
              <Card className="p-8 text-center">
                <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
                <h4 className="text-lg font-semibold mb-2">No Active Jobs</h4>
                <p className="text-muted-foreground mb-4">Browse available jobs to get started</p>
                <Button onClick={() => window.location.hash = '#jobs'}>
                  Browse Jobs
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {activeJobs.map(job => (
                  <Card key={job.id} className="p-6 hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedJob(job)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold">{job.title}</h3>
                          <Badge>{job.status.replace('_', ' ')}</Badge>
                        </div>
                        <p className="text-muted-foreground mb-4">{job.description}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>{job.address.city}, {job.address.state}</span>
                          </div>
                          {job.scheduledStart && (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span>{new Date(job.scheduledStart).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-accent font-mono">
                          ${(job.estimatedCost?.min || 0).toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">{job.laborHours || 0}h estimated</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="route">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Route Optimization</h3>
                  <p className="text-muted-foreground">Plan your daily route to maximize efficiency</p>
                </div>
                <Badge variant="secondary" className="text-base px-4 py-2">
                  <Path className="w-5 h-5 mr-2" />
                  {activeJobs.length} Stops
                </Badge>
              </div>

              {activeJobs.length === 0 ? (
                <Card className="p-12 text-center border-2 border-dashed">
                  <Path className="w-20 h-20 text-muted-foreground mx-auto mb-4" weight="duotone" />
                  <h4 className="text-xl font-semibold mb-2">No Active Jobs to Route</h4>
                  <p className="text-muted-foreground mb-6">Accept some jobs to start optimizing your route</p>
                  <div className="flex gap-3 justify-center">
                    <Button onClick={() => window.location.hash = '#jobs'}>
                      Browse Jobs
                    </Button>
                    <Button variant="outline" onClick={() => setActiveTab('my-bids')}>
                      View My Bids
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                      <RouteOptimizer
                        jobs={activeJobs.map(job => ({
                          id: job.id,
                          title: job.title,
                          address: `${job.address.street}, ${job.address.city}, ${job.address.state} ${job.address.zip}`,
                          location: {
                            lat: job.address.lat || 0,
                            lng: job.address.lng || 0,
                          },
                          urgency: job.urgency,
                          estimatedDuration: job.laborHours ? (job.laborHours * 3600) : undefined,
                        }))}
                        contractorLocation={{
                          lat: profile.location.lat,
                          lng: profile.location.lng,
                          address: profile.location.address,
                        }}
                        onRouteOptimized={(route) => {
                          console.log('Route optimized:', route);
                          toast.success('Route optimized successfully!');
                        }}
                      />
                    </Card>
                  </div>
                  <div className="space-y-4">
                    <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                      <h4 className="font-semibold mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-primary" />
                        Route Stats
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Distance</span>
                          <span className="font-semibold">—</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Estimated Time</span>
                          <span className="font-semibold">—</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fuel Cost</span>
                          <span className="font-semibold">—</span>
                        </div>
                      </div>
                    </Card>
                    <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
                      <h4 className="font-semibold mb-4 flex items-center gap-2">
                        <Lightning className="w-5 h-5 text-accent" />
                        Quick Tips
                      </h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Routes are optimized by distance and urgency</li>
                        <li>• Consider traffic patterns when scheduling</li>
                        <li>• Group jobs by location when possible</li>
                        <li>• Update job status to keep route current</li>
                      </ul>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="completed">
            {completedJobs.length === 0 ? (
              <Card className="p-8 text-center">
                <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
                <h4 className="text-lg font-semibold mb-2">No Completed Jobs Yet</h4>
                <p className="text-muted-foreground">Completed jobs will appear here</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {completedJobs.map(job => (
                  <Card key={job.id} className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2">{job.title}</h3>
                        <p className="text-muted-foreground mb-4">{job.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Completed {new Date(job.completedAt!).toLocaleDateString()}</span>
                          {job.rating && (
                            <div className="flex items-center gap-1 text-accent">
                              <Star className="w-4 h-4" weight="fill" />
                              <span className="font-semibold">{job.rating.overallScore}/100</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-foreground font-mono">
                          ${job.actualCost?.toLocaleString() || (job.estimatedCost?.min || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="earnings">
            <div className="mb-6">
              <FeatureExplanation
                title="Earnings Dashboard"
                description="Track all your earnings with complete transparency. You keep 100% of what you earn - zero platform fees. View payment history, request payouts, and manage your finances."
                features={[
                  "View total earnings, available balance, and pending payments",
                  "Request instant or standard payouts (instant has 1.5% fee)",
                  "Track earnings by job with detailed breakdowns",
                  "See payment history and transaction details"
                ]}
                linkTo="#help"
                linkText="Learn about earnings"
                variant="info"
              />
            </div>
            <EarningsDashboard earnings={earnings} user={user} onUpdate={loadData} />
          </TabsContent>

          <TabsContent value="learning">
            <div className="mb-6">
              <FeatureExplanation
                title="AI Learning & Accuracy Metrics"
                description="Our AI learns from every job to improve estimate accuracy. Track your estimation performance, see how the platform learns from your work, and get insights to improve your bidding."
                features={[
                  "Track estimate accuracy over time",
                  "See how AI learns from your completed jobs",
                  "Get insights to improve your bidding strategy",
                  "View confidence scores and prediction accuracy"
                ]}
                linkTo="#help"
                linkText="Learn about AI learning"
                variant="guide"
              />
            </div>
            <Card className="glass-card p-6 border-0 bg-transparent">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-accent">
                    <Brain className="w-7 h-7 text-white" weight="duotone" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">AI Learning & Accuracy Metrics</h3>
                  <p className="text-muted-foreground">Platform intelligence and estimation accuracy</p>
                </div>
              </div>
              <AILearningDashboard contractorId={user.id} />
            </Card>
          </TabsContent>

          <TabsContent value="compliance">
            <div className="mb-6">
              <FeatureExplanation
                title="Compliance Dashboard"
                description="Stay compliant and verified. Manage all your licenses, insurance, permits, and certifications in one place. Keep your profile up-to-date to maintain verification status."
                features={[
                  "Track license expiration dates and renewals",
                  "Manage insurance policies and coverage",
                  "Store permits and certifications",
                  "Get reminders for upcoming renewals",
                  "Maintain verified contractor status"
                ]}
                linkTo="#help"
                linkText="Learn about compliance"
                variant="info"
              />
            </div>
            <ComplianceDashboard user={user} />
          </TabsContent>

          <TabsContent value="subcontractors">
            <div className="mb-6">
              <FeatureExplanation
                title="Find Help & Subcontractors"
                description="Expand your capabilities by finding qualified subcontractors for specialized work. Hire help for large projects, manage your crew, and build your network."
                features={[
                  "Find verified subcontractors by specialty",
                  "Hire subcontractors for specific jobs",
                  "Manage your crew and team members",
                  "Track subcontractor performance",
                  "Build your professional network"
                ]}
                linkTo="#help"
                linkText="Learn about subcontractors"
                variant="guide"
              />
            </div>
            <Tabs defaultValue="hire" className="w-full">
              <TabsList className="grid w-full max-w-2xl grid-cols-3 mb-6" style={{ backgroundColor: 'var(--card)' }}>
                <TabsTrigger value="hire">
                  <Users className="w-4 h-4 mr-2" />
                  Hire Subcontractors
                </TabsTrigger>
                <TabsTrigger value="find">
                  <Briefcase className="w-4 h-4 mr-2" />
                  Find Subcontractors
                </TabsTrigger>
                <TabsTrigger value="crew">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Crew
                </TabsTrigger>
              </TabsList>

              <TabsContent value="hire">
                <HireSubcontractors user={user} />
              </TabsContent>

              <TabsContent value="find">
                <SubcontractorFinder contractorId={user?.id} />
              </TabsContent>

              <TabsContent value="crew">
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Crew Management</h3>
                    <p className="text-sm text-muted-foreground">
                      Select a job to manage its crew and track progress
                    </p>
                  </div>
                  {activeJobs.length === 0 ? (
                    <Card style={{ backgroundColor: 'var(--card)' }}>
                      <CardContent className="p-12 text-center">
                        <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                        <h4 className="text-lg font-semibold mb-2">No Active Jobs</h4>
                        <p className="text-muted-foreground mb-4">
                          You need active jobs with sub-jobs to manage a crew
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-4">
                      {selectedJob ? (
                        <div>
                          <PushableButton
                            onClick={() => setSelectedJob(null)}
                            color="#f3f4f6"
                            size="sm"
                            className="mb-4"
                          >
                            ← Back to Job List
                          </PushableButton>
                          {(selectedJob.estimatedCost?.max || selectedJob.actualCost || 0) >= 20000 ? (
                            <CrewManagement user={user} parentJob={selectedJob} />
                          ) : (
                            <Card style={{ backgroundColor: 'var(--card)' }}>
                              <CardContent className="p-12 text-center">
                                <WarningCircle className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
                                <h4 className="text-lg font-semibold mb-2">No Sub-Jobs Available</h4>
                                <p className="text-muted-foreground">
                                  This job doesn't have sub-jobs yet. Create sub-jobs in the "Hire Subcontractors" tab.
                                </p>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                      ) : (
                        <>
                          {activeJobs
                            .filter(job => {
                              const totalAmount = job.estimatedCost?.max || job.actualCost || 0;
                              return totalAmount >= 20000; // Large jobs that would have sub-jobs
                            })
                            .map((job) => (
                              <Card key={job.id} style={{ backgroundColor: 'var(--card)' }}>
                                <CardContent className="p-6">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <h4 className="font-bold mb-1">{job.title}</h4>
                                      <p className="text-sm text-muted-foreground">
                                        {job.address.city}, {job.address.state}
                                      </p>
                                      <p className="text-sm text-muted-foreground mt-1">
                                        Budget: ${(job.estimatedCost?.max || job.actualCost || 0).toLocaleString()}
                                      </p>
                                    </div>
                                    <PushableButton
                                      onClick={() => setSelectedJob(job)}
                                      color="#008bf8"
                                      size="sm"
                                    >
                                      Manage Crew
                                    </PushableButton>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          {activeJobs.filter(job => {
                            const totalAmount = job.estimatedCost?.max || job.actualCost || 0;
                            return totalAmount >= 20000;
                          }).length === 0 && (
                            <Card style={{ backgroundColor: 'var(--card)' }}>
                              <CardContent className="p-12 text-center">
                                <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                                <h4 className="text-lg font-semibold mb-2">No Large Jobs Found</h4>
                                <p className="text-muted-foreground mb-4">
                                  Jobs over $20,000 can have sub-jobs and crew management. Create larger jobs to use this feature.
                                </p>
                              </CardContent>
                            </Card>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="territories">
            {user && <OwnedCountiesDashboard user={user} />}
          </TabsContent>

          <TabsContent value="warranty">
            <ContractorWarrantyAwareness 
              contractorId={user.id}
              warrantyStrikes={user.contractorProfile?.warrantyStrikes || 0}
              forgivenessWeeksRemaining={user.contractorProfile?.forgivenessWeeksRemaining || 0}
            />
          </TabsContent>

          <TabsContent value="skills">
            <ContractorSkillsPage user={user} />
          </TabsContent>

          <TabsContent value="intelligence" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ContractorBusinessIntelligence contractorId={user.id} />
              <JobRecommendationEngine userId={user.id} />
            </div>
            <PerformanceBenchmarking userId={user.id} userRole="contractor" />
            {/* Depth Pack v2.0 - Communication Settings */}
            <AutoStatus contractorId={user.id} />
            {/* Depth Pack v2.0 - Broadcast Messaging */}
            <div className="mt-6">
              <Broadcast contractorId={user.id} />
            </div>
            {/* Depth Pack v2.0 - AI Intelligence */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScopeAnalyzerPro
                mediaFiles={[]}
                onAnalysisComplete={(analysis) => {
                  toast.success('Scope analysis complete');
                }}
              />
              <ChatAssistant
                userRole="contractor"
                onMessage={async (message) => {
                  // Mock AI response
                  return `I understand you're asking about: ${message}. Here's how I can help...`;
                }}
              />
            </div>
          </TabsContent>

          <TabsContent value="optimization" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ContractorRevenueOptimizer contractorId={user.id} />
              <ContractorScheduleOptimizer contractorId={user.id} />
            </div>
            <ContractorLeadScoring contractorId={user.id} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <ContractorPerformanceInsights contractorId={user.id} />
            <ContractorPortfolioBuilder contractorId={user.id} />
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            <ContractorTeamManagement />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ContractorSkillDevelopment />
              <ContractorCertificationTracker />
            </div>
          </TabsContent>

          <TabsContent value="financial" className="space-y-6">
            <ContractorFinancialPlanning />
            <ContractorCompetitiveAnalysis />
            <PayoutOptions contractorId={user?.id || ''} />
            <TaxDocs contractorId={user?.id || ''} />
          </TabsContent>

          <TabsContent value="test-jobs">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Test Job Generator</h2>
                <p className="text-muted-foreground">
                  Generate test jobs at different scales to simulate active jobs coming through
                </p>
              </div>
              <TestJobGenerator onJobsCreated={(count) => {
                toast.success(`Generated ${count} test job${count !== 1 ? 's' : ''}`);
                loadData(); // Reload jobs
              }} />
            </div>
          </TabsContent>
        </Tabs>

        {/* AI Estimates Accuracy - Moved to Bottom */}
        <div className="mt-12">
          <EstimateAccuracyTrend contractorId={user.id} />
        </div>
      </div>

      {selectedJob && (
        <JobDetails 
          job={selectedJob} 
          user={user} 
          onClose={() => setSelectedJob(null)}
          onJobUpdated={loadData}
        />
      )}
    </div>
  );
}

// Job List Component with Match Quality
function JobList({ jobs, onJobSelect }: { jobs: Array<{ job: Job; match: any }>; onJobSelect: (job: Job) => void }) {
  if (jobs.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
        <h4 className="text-lg font-semibold mb-2">No Matching Jobs</h4>
        <p className="text-muted-foreground">No jobs found for your specialties</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map(({ job, match }) => (
        <Card
          key={job.id}
          className="p-6 hover:border-primary/50 transition-colors cursor-pointer"
          onClick={() => onJobSelect(job)}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold">{job.title}</h3>
                {match && isBestMatch(match) && (
                  <Badge className="bg-accent text-white">Best Match</Badge>
                )}
                {match && (
                  <Badge variant="secondary">
                    {Math.round(match.matchScore)}% Match
                  </Badge>
                )}
                <Badge variant={job.urgency === 'emergency' ? 'destructive' : job.urgency === 'urgent' ? 'default' : 'secondary'}>
                  {job.urgency}
                </Badge>
              </div>
              <p className="text-muted-foreground mb-4 line-clamp-2">{job.description}</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{job.address.city}, {job.address.state}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{job.laborHours || 0}h</span>
                </div>
                {match && match.reasons.length > 0 && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {match.reasons.slice(0, 2).join(' • ')}
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-accent font-mono">
                ${(job.estimatedCost?.max || 0).toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">{job.bids.length} bids</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
