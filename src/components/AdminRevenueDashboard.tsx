import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CurrencyDollar,
  Bank,
  Wallet,
  TrendUp,
  Users,
  Briefcase,
  ChartBar,
  Clock,
  CheckCircle,
  XCircle,
  TestTube,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import { getFirst300ClaimedZips } from '@/lib/first300';
import { getTotalTerritoryCount } from '@/lib/territory-data';

type DemoScale = 'actual' | '100' | '1k' | '10k' | '50k' | '100k' | '250k' | '500k' | '1m';

export function AdminRevenueDashboard() {
  const [demoScale, setDemoScale] = useState<DemoScale>(() => {
    // Get from localStorage to sync with AnalyticsDashboard
    const stored = localStorage.getItem('admin-demo-scale');
    return (stored as DemoScale) || 'actual';
  });
  const [demoMode, setDemoMode] = useState(true); // Enable by default
  const [demoSpeed, setDemoSpeed] = useState(100); // 100x speed
  const [revenueData, setRevenueData] = useState({
    escrow: 0,
    estimatedEscrow: 0,
    totalJobs: 0,
    owedToContractors: 0,
    owedToSubcontractors: 0,
    platformRevenue: 0,
    territoryRevenue: 0,
    partnerEarnings: 0,
    completedJobs: 0,
    activeJobs: 0,
    pendingJobs: 0,
  });
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [contractors, setContractors] = useState<User[]>([]);
  const [subcontractors, setSubcontractors] = useState<User[]>([]);
  const [claimedTerritories, setClaimedTerritories] = useState(0);

  // Demo scale multipliers - calculate based on actual user count
  const scaleMultipliers = useMemo(() => {
    const actualUserCount = contractors.length + subcontractors.length || 1; // Avoid division by zero
    return {
      actual: 1,
      '100': 100 / actualUserCount,
      '1k': 1000 / actualUserCount,
      '10k': 10000 / actualUserCount,
      '50k': 50000 / actualUserCount,
      '100k': 100000 / actualUserCount,
      '250k': 250000 / actualUserCount,
      '500k': 500000 / actualUserCount,
      '1m': 1000000 / actualUserCount,
    };
  }, [contractors.length, subcontractors.length]);

  // Calculate scaled users - must be before early return to maintain hook order
  const scaledUsers = useMemo(() => {
    const baseUsers = contractors.length + subcontractors.length;
    const multiplier = scaleMultipliers[demoScale];
    return Math.round(baseUsers * multiplier);
  }, [contractors.length, subcontractors.length, demoScale, scaleMultipliers]);

  useEffect(() => {
    loadRevenueData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoScale]);

  // Live demo mode - simulate changing numbers in real-time
  useEffect(() => {
    if (!demoMode) return;
    
    const interval = setInterval(() => {
      setRevenueData(prev => {
        // Simulate incremental changes to simulate a live system
        const changeRate = demoSpeed / 100; // Higher speed = bigger changes
        
        return {
          escrow: prev.escrow + (Math.random() * 5000 * changeRate),
          estimatedEscrow: prev.estimatedEscrow + (Math.random() * 10000 * changeRate),
          totalJobs: prev.totalJobs + (Math.random() * 15000 * changeRate),
          owedToContractors: prev.owedToContractors + (Math.random() * 3000 * changeRate),
          owedToSubcontractors: prev.owedToSubcontractors + (Math.random() * 2000 * changeRate),
          platformRevenue: prev.platformRevenue + (Math.random() * 200 * changeRate),
          territoryRevenue: prev.territoryRevenue + (Math.random() * 100 * changeRate),
          partnerEarnings: prev.partnerEarnings + (Math.random() * 20 * changeRate),
          completedJobs: prev.completedJobs + Math.floor(Math.random() * 3 * changeRate),
          activeJobs: prev.activeJobs + Math.floor((Math.random() - 0.3) * 2 * changeRate), // Can go up or down
          pendingJobs: prev.pendingJobs + Math.floor((Math.random() - 0.2) * 3 * changeRate), // Can go up or down
        };
      });
      
      // Occasionally reload base data to keep it fresh
      if (Math.random() > 0.95) {
        loadRevenueData();
      }
    }, 1000 / demoSpeed); // Update based on demo speed (100x = every 10ms)

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode, demoSpeed]);

  const loadRevenueData = async () => {
    setLoading(true);
    try {
      // Year 1 projection: 500 territories sold total
      const YEAR_1_TERRITORY_TARGET = 500;
      
      // Load all jobs
      const allJobs = await dataStore.getJobs();
      setJobs(allJobs);

      // Load all users
      const allUsers = await dataStore.getUsers();
      const contractorUsers = allUsers.filter(u => u.role === 'contractor');
      const subcontractorUsers = allUsers.filter(u => u.role === 'subcontractor');
      setContractors(contractorUsers);
      setSubcontractors(subcontractorUsers);

      // Load claimed territories
      // For demo: Show 500 territories sold in year 1
      const claims = await getFirst300ClaimedZips();
      // Use actual claimed or 500 for year 1 projection
      const totalClaimed = demoScale === 'actual' ? claims.length : YEAR_1_TERRITORY_TARGET;
      setClaimedTerritories(totalClaimed);

      // Calculate multiplier for demo scale based on current user count
      const actualUserCount = contractorUsers.length + subcontractorUsers.length || 1;
      const multiplier = demoScale === 'actual' ? 1 :
        demoScale === '100' ? 100 / actualUserCount :
        demoScale === '1k' ? 1000 / actualUserCount :
        demoScale === '10k' ? 10000 / actualUserCount :
        demoScale === '50k' ? 50000 / actualUserCount :
        demoScale === '100k' ? 100000 / actualUserCount :
        demoScale === '250k' ? 250000 / actualUserCount :
        demoScale === '500k' ? 500000 / actualUserCount :
        1000000 / actualUserCount;

      // Calculate revenue metrics
      const totalJobValue = allJobs.reduce((sum, job) => {
        const cost = job.actualCost || job.estimatedCost?.max || 0;
        return sum + cost;
      }, 0) * multiplier;

      // Escrow: Jobs that are in progress (funds held in escrow, not yet released)
      // Only count jobs where payment has been made but not yet released to contractor
      const escrowAmount = allJobs
        .filter(job => job.status === 'in_progress' && job.contractorId)
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0) * multiplier;

      // Estimated Escrow: All active and pending jobs (future escrow when payment is made)
      const estimatedEscrowAmount = allJobs
        .filter(job => (job.status === 'posted' || job.status === 'bidding' || job.status === 'in_progress') && !job.contractorId)
        .reduce((sum, job) => {
          const cost = job.estimatedCost?.max || job.estimatedCost?.min || 0;
          return sum + cost;
        }, 0) * multiplier;

      // Owed to contractors: Completed jobs not yet paid out (completed but payment not released)
      // These are jobs that are completed but funds are still in escrow
      // Contractors get 100% of job amount (no platform fee deducted from them)
      const completedContractorJobs = allJobs.filter(job => 
        job.status === 'completed' && job.contractorId && (!(job as any).paymentStatus || (job as any).paymentStatus === 'pending')
      );
      const owedToContractors = completedContractorJobs
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost; // 100% to contractor (platform fee is separate, paid by homeowner per draw schedule)
        }, 0) * multiplier;

      // Owed to subcontractors: Sub-jobs completed but not paid
      // These are jobs posted by contractors (sub-jobs) that are completed but not paid
      const subJobs = allJobs.filter(job => job.postedByContractor === true);
      const completedSubJobs = subJobs.filter(job => 
        job.status === 'completed' && (!(job as any).paymentStatus || (job as any).paymentStatus === 'pending')
      );
      const owedToSubcontractors = completedSubJobs
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost; // 100% to subcontractor
        }, 0) * multiplier;

      // Platform revenue: $20 per job posting + $5 for first two draws, $20 for last draw
      // Each job typically has 3 payment installments: $5 + $5 + $20 = $30 per job on average
      const jobsWithPaymentSchedules = allJobs.filter(job => 
        job.status === 'assigned' || job.status === 'in_progress' || job.status === 'completed'
      );
      const estimatedDrawSchedules = jobsWithPaymentSchedules.length * 3; // Average 3 installments per job
      const drawScheduleRevenue = (jobsWithPaymentSchedules.length * 2 * 5 + jobsWithPaymentSchedules.length * 20) * multiplier; // $5 for first two, $20 for last
      const jobPostingRevenue = allJobs.length * 20 * multiplier; // $20 per job posting
      const platformRevenue = jobPostingRevenue + drawScheduleRevenue;

      // Territory revenue: FIPS-based pricing (highly competitive) - average $12.99/month per territory after first 300
      // For year 1 projection: 500 territories sold total
      const first300Count = 300;
      // Use 500 for year 1 (500 sold), or actual claimed
      const year1Territories = demoScale === 'actual' ? totalClaimed : YEAR_1_TERRITORY_TARGET;
      const paidTerritories = Math.max(0, year1Territories - first300Count);
      const territoryRevenue = paidTerritories * 12.99 * multiplier; // Average $12.99/month per paid territory (FIPS-based)

      // Partner earnings: Revenue FROM partners (commissions, referral fees) - NOT money owed
      // This is money the platform receives from partners, not money we owe them
      const partnerEarnings = platformRevenue * 0.1 * multiplier; // 10% of platform revenue comes from partner commissions/referrals

      setRevenueData({
        escrow: escrowAmount,
        estimatedEscrow: estimatedEscrowAmount,
        totalJobs: totalJobValue,
        owedToContractors,
        owedToSubcontractors,
        platformRevenue,
        territoryRevenue,
        partnerEarnings,
        completedJobs: Math.round(allJobs.filter(j => j.status === 'completed').length * multiplier),
        activeJobs: Math.round(allJobs.filter(j => j.status === 'in_progress').length * multiplier),
        pendingJobs: Math.round(allJobs.filter(j => j.status === 'posted' || j.status === 'bidding').length * multiplier),
      });
    } catch (error) {
      console.error('Failed to load revenue data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading revenue data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
            Revenue Dashboard
          </h2>
          <p className="text-muted-foreground">
            Track platform revenue, escrow, and payouts {demoMode && <span className="text-green-600 font-semibold">• LIVE</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={demoMode ? 'default' : 'outline'}
            onClick={() => setDemoMode(!demoMode)}
            className="flex items-center gap-2"
          >
            <TestTube className="w-4 h-4" />
            {demoMode ? '🟢 LIVE DEMO' : 'Start Live Demo'}
          </Button>
          {demoMode && (
            <>
              <Select value={demoSpeed.toString()} onValueChange={(v) => setDemoSpeed(parseInt(v))}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10x Speed</SelectItem>
                  <SelectItem value="50">50x Speed</SelectItem>
                  <SelectItem value="100">100x Speed</SelectItem>
                  <SelectItem value="500">500x Speed</SelectItem>
                </SelectContent>
              </Select>
              <Badge className="bg-green-500 text-white animate-pulse">
                Updating every {Math.round(2000 / demoSpeed)}ms
              </Badge>
            </>
          )}
          <TestTube className="w-5 h-5 text-muted-foreground" />
          <Select value={demoScale} onValueChange={(v) => {
            const scale = v as DemoScale;
            setDemoScale(scale);
            localStorage.setItem('admin-demo-scale', scale);
          }}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select scale" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="actual">Actual Data</SelectItem>
              <SelectItem value="100">100 Users</SelectItem>
              <SelectItem value="1k">1,000 Users</SelectItem>
              <SelectItem value="10k">10,000 Users</SelectItem>
              <SelectItem value="50k">50,000 Users</SelectItem>
              <SelectItem value="100k">100,000 Users</SelectItem>
              <SelectItem value="250k">250,000 Users</SelectItem>
              <SelectItem value="500k">500,000 Users</SelectItem>
              <SelectItem value="1m">1,000,000 Users</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {demoMode && (
        <Card className="bg-green-500/10 border-green-500/30 border-2">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <p className="text-sm text-green-700 dark:text-green-400 font-semibold">
                <strong>LIVE DEMO MODE ACTIVE:</strong> Revenue metrics updating in real-time at {demoSpeed}x speed. Watch the numbers change!
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      {demoScale !== 'actual' && (
        <Card className="bg-blue-500/10 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TestTube className="w-5 h-5 text-blue-600" />
              <p className="text-sm text-blue-600">
                <strong>Demo Scale:</strong> Showing projected metrics for {
                  demoScale === '100' ? '100' :
                  demoScale === '1k' ? '1,000' :
                  demoScale === '10k' ? '10,000' :
                  demoScale === '50k' ? '50,000' :
                  demoScale === '100k' ? '100,000' :
                  demoScale === '250k' ? '250,000' :
                  demoScale === '500k' ? '500,000' :
                  '1,000,000'
                } users
                {scaledUsers > 0 && ` (~${scaledUsers.toLocaleString()} contractors/subcontractors)`}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Bank className="w-4 h-4" />
                <span>In Escrow</span>
              </div>
              <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                Held
              </Badge>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>
              {formatCurrency(revenueData.escrow)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {revenueData.activeJobs} active jobs
            </p>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Bank className="w-4 h-4" />
                <span>Estimated Escrow</span>
              </div>
              <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/20">
                Projected
              </Badge>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>
              {formatCurrency(revenueData.estimatedEscrow)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {revenueData.pendingJobs + revenueData.activeJobs} pending + active jobs
            </p>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Briefcase className="w-4 h-4" />
                <span>Total Job Value</span>
              </div>
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                All Time
              </Badge>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>
              {formatCurrency(revenueData.totalJobs)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {demoScale === 'actual' ? jobs.length : Math.round(jobs.length * scaleMultipliers[demoScale]).toLocaleString()} total jobs
            </p>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>Owed to Contractors</span>
              </div>
              <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                Pending
              </Badge>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>
              {formatCurrency(revenueData.owedToContractors)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {demoScale === 'actual' ? contractors.length : Math.round(contractors.length * scaleMultipliers[demoScale]).toLocaleString()} contractors
            </p>
            {/* Projections */}
            {demoScale === 'actual' && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs font-semibold mb-2 text-muted-foreground">Projected at Scale</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">100k users:</p>
                    <p className="font-semibold">
                      {formatCurrency((revenueData.owedToContractors / (contractors.length || 1)) * 100000)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">1M users:</p>
                    <p className="font-semibold">
                      {formatCurrency((revenueData.owedToContractors / (contractors.length || 1)) * 1000000)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>Owed to Subcontractors</span>
              </div>
              <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/20">
                Pending
              </Badge>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--card-foreground)' }}>
              {formatCurrency(revenueData.owedToSubcontractors)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {demoScale === 'actual' ? subcontractors.length : Math.round(subcontractors.length * scaleMultipliers[demoScale]).toLocaleString()} subcontractors
            </p>
            {/* Projections */}
            {demoScale === 'actual' && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs font-semibold mb-2 text-muted-foreground">Projected at Scale</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">100k users:</p>
                    <p className="font-semibold">
                      {formatCurrency((revenueData.owedToSubcontractors / (subcontractors.length || 1)) * 100000)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">1M users:</p>
                    <p className="font-semibold">
                      {formatCurrency((revenueData.owedToSubcontractors / (subcontractors.length || 1)) * 1000000)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Platform Revenue */}
      <Card style={{ backgroundColor: 'var(--card)' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendUp className="w-5 h-5 text-green-600" />
            Platform Revenue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-4xl font-bold text-green-600">
                {formatCurrency(revenueData.platformRevenue)}
              </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    From job posting fees ($20/job) and draw schedule fees ($5 for first two, $20 for final)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Breakdown</p>
                  <p className="text-xs text-muted-foreground">
                    Posting fees: {formatCurrency(jobs.length * 20 * scaleMultipliers[demoScale])}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Draw schedule fees: {formatCurrency(revenueData.platformRevenue - (jobs.length * 20 * scaleMultipliers[demoScale]))}
                  </p>
                </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Revenue Progress</span>
              <span className="font-semibold">
                {((revenueData.platformRevenue / (revenueData.totalJobs * 0.1)) * 100).toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={(revenueData.platformRevenue / (revenueData.totalJobs * 0.1)) * 100} 
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Territory Analytics Pricing */}
      <Card style={{ backgroundColor: 'var(--card)' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChartBar className="w-5 h-5 text-indigo-600" />
            Territory Analytics Pricing
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-4xl font-bold text-indigo-600">
                {formatCurrency(revenueData.territoryRevenue)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Monthly recurring revenue from territory subscriptions
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Current Status</p>
              <p className="text-xs text-muted-foreground">
                Total claimed: {demoScale === 'actual' ? claimedTerritories : Math.round(claimedTerritories * scaleMultipliers[demoScale]).toLocaleString()}
                {demoScale !== 'actual' && ' (Year 1: 500 Sold)'}
              </p>
              <p className="text-xs text-muted-foreground">
                Paid territories: {demoScale === 'actual' ? Math.max(0, claimedTerritories - 300) : Math.round(Math.max(0, claimedTerritories - 300) * scaleMultipliers[demoScale]).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                Rate: FIPS-based pricing (avg $12.99/month)
              </p>
            </div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">First 300 (Free)</span>
              <span className="font-semibold">
                {Math.min(claimedTerritories, 300)} territories
              </span>
            </div>
            <Progress 
              value={(Math.min(claimedTerritories, 300) / 300) * 100} 
              className="h-2"
            />
          </div>
          
          {/* Projections */}
          <div className="mt-6 pt-4 border-t">
            <p className="text-sm font-semibold mb-3 text-muted-foreground">Revenue Projections</p>
            <div className="mb-3 p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <p className="text-xs font-semibold text-indigo-600 mb-1">Year 1 Target</p>
              <p className="text-sm text-muted-foreground">500 territories sold (300 free + 200 paid)</p>
              <p className="text-lg font-bold text-indigo-600 mt-1">
                {formatCurrency(200 * 20 * (demoScale === 'actual' ? 1 : scaleMultipliers[demoScale]))}/mo
              </p>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(200 * 20 * 12 * (demoScale === 'actual' ? 1 : scaleMultipliers[demoScale]))}/yr
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { count: 1000, label: '1,000 territories' },
                { count: 2000, label: '2,000 territories' },
                { count: 5000, label: '5,000 territories' },
              ].map((projection) => {
                const paidCount = Math.max(0, projection.count - 300);
                const monthlyRevenue = paidCount * 20 * (demoScale === 'actual' ? 1 : scaleMultipliers[demoScale]);
                const annualRevenue = monthlyRevenue * 12;
                return (
                  <div key={projection.count} className="p-3 rounded-lg border bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-1">{projection.label}</p>
                    <p className="text-lg font-bold text-indigo-600">{formatCurrency(monthlyRevenue)}/mo</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(annualRevenue)}/yr</p>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Partner Revenue (FROM Partners) */}
      <Card style={{ backgroundColor: 'var(--card)' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-600" />
            Partner Revenue (Income FROM Partners)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-xs text-amber-600 font-medium">
              💰 This is revenue the platform receives FROM partners (commissions, referral fees), NOT money owed to partners.
            </p>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-4xl font-bold text-amber-600">
                {formatCurrency(revenueData.partnerEarnings)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Commission & referral revenue from partners
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Revenue Sources</p>
              <p className="text-xs text-muted-foreground">
                Material suppliers (commissions): {formatCurrency(revenueData.partnerEarnings * 0.4)}
              </p>
              <p className="text-xs text-muted-foreground">
                Insurance partners (referrals): {formatCurrency(revenueData.partnerEarnings * 0.35)}
              </p>
              <p className="text-xs text-muted-foreground">
                Real estate (referrals): {formatCurrency(revenueData.partnerEarnings * 0.15)}
              </p>
              <p className="text-xs text-muted-foreground">
                Other affiliates: {formatCurrency(revenueData.partnerEarnings * 0.1)}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Partner Revenue Share</span>
              <span className="font-semibold">
                10% of platform revenue
              </span>
            </div>
            <Progress 
              value={10} 
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Job Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <span className="text-sm font-medium text-muted-foreground">Pending Jobs</span>
            </div>
            <p className="text-2xl font-bold">{revenueData.pendingJobs}</p>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendUp className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-muted-foreground">Active Jobs</span>
            </div>
            <p className="text-2xl font-bold">{revenueData.activeJobs}</p>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-muted-foreground">Completed Jobs</span>
            </div>
            <p className="text-2xl font-bold">{revenueData.completedJobs}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

