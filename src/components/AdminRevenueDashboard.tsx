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
    const stored = localStorage.getItem('admin-demo-scale');
    return (stored as DemoScale) || 'actual';
  });
  const [demoMode, setDemoMode] = useState(true);
  const [demoSpeed, setDemoSpeed] = useState(5);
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
  const [baseData, setBaseData] = useState<typeof revenueData | null>(null);

  const scaleMultipliers = useMemo(() => {
    const actualUserCount = contractors.length + subcontractors.length || 1;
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

  const scaledUsers = useMemo(() => {
    const baseUsers = contractors.length + subcontractors.length;
    const multiplier = scaleMultipliers[demoScale];
    return Math.round(baseUsers * multiplier);
  }, [contractors.length, subcontractors.length, demoScale, scaleMultipliers]);

  useEffect(() => {
    loadRevenueData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoScale]);

  // Store base data when demo starts
  useEffect(() => {
    if (demoMode && revenueData.escrow > 0 && !baseData) {
      setBaseData({ ...revenueData });
    } else if (!demoMode) {
      setBaseData(null);
    }
  }, [demoMode, revenueData, baseData]);

  // Live demo mode - incremental growth that accumulates continuously
  useEffect(() => {
    if (!demoMode || !baseData) return;
    
    const updateInterval = Math.max(500, 2000 / demoSpeed); // Slower speeds = longer intervals
    const multiplier = scaleMultipliers[demoScale];
    const avgJobValue = 8500;
    const platformFeePerJob = 50;
    
    const interval = setInterval(() => {
      setRevenueData(prev => {
        // Calculate incremental changes based on speed and interval
        const speedFactor = demoSpeed / 10; // Normalize speed
        const intervalSeconds = updateInterval / 1000;
        
        // Growth rates - incremental additions per update cycle
        const newJobsPosted = (0.2 + Math.random() * 0.3) * speedFactor; // 0.2-0.5 jobs per cycle
        const newJobsCompleted = newJobsPosted * 0.6; // 60% complete
        const newJobsActive = newJobsPosted * 0.25; // 25% become active
        const newJobsPending = newJobsPosted * 0.15; // 15% stay pending
        
        // Escrow flow: new jobs → escrow → completed → paid out
        const jobsMovingToEscrow = newJobsActive * 0.85; // 85% of active move to escrow
        const escrowIncrease = jobsMovingToEscrow * avgJobValue;
        const escrowReleased = newJobsCompleted * avgJobValue * 0.92; // 92% released to contractors
        
        // Incremental additions - always growing
        return {
          escrow: prev.escrow + Math.max(0, (escrowIncrease * multiplier) - (escrowReleased * 0.1 * multiplier)),
          estimatedEscrow: prev.estimatedEscrow + (newJobsPending * avgJobValue * multiplier),
          totalJobs: prev.totalJobs + (newJobsPosted * avgJobValue * multiplier),
          owedToContractors: prev.owedToContractors + (escrowReleased * multiplier),
          owedToSubcontractors: prev.owedToSubcontractors + (escrowReleased * 0.12 * multiplier),
          platformRevenue: prev.platformRevenue + (newJobsCompleted * platformFeePerJob * multiplier),
          territoryRevenue: prev.territoryRevenue + (intervalSeconds * 1.5 * speedFactor * multiplier),
          partnerEarnings: prev.partnerEarnings + (newJobsCompleted * platformFeePerJob * 0.1 * multiplier),
          completedJobs: prev.completedJobs + Math.floor(newJobsCompleted),
          activeJobs: Math.max(0, Math.floor(prev.activeJobs + newJobsActive - newJobsCompleted)),
          pendingJobs: Math.max(0, Math.floor(prev.pendingJobs + newJobsPosted - newJobsActive)),
        };
      });
    }, updateInterval);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode, demoSpeed, demoScale, baseData, scaleMultipliers]);

  const loadRevenueData = async () => {
    setLoading(true);
    try {
      const YEAR_1_TERRITORY_TARGET = 500;
      
      const allJobs = await dataStore.getJobs();
      setJobs(allJobs);

      const allUsers = await dataStore.getUsers();
      const contractorUsers = allUsers.filter(u => u.role === 'contractor');
      const subcontractorUsers = allUsers.filter(u => u.role === 'subcontractor');
      setContractors(contractorUsers);
      setSubcontractors(subcontractorUsers);

      const claims = await getFirst300ClaimedZips();
      const totalClaimed = demoScale === 'actual' ? claims.length : YEAR_1_TERRITORY_TARGET;
      setClaimedTerritories(totalClaimed);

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

      const totalJobValue = allJobs.reduce((sum, job) => {
        const cost = job.actualCost || job.estimatedCost?.max || 0;
        return sum + cost;
      }, 0) * multiplier;

      const escrowAmount = allJobs
        .filter(job => job.status === 'in_progress' && job.contractorId)
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0) * multiplier;

      const estimatedEscrowAmount = allJobs
        .filter(job => (job.status === 'posted' || job.status === 'bidding' || job.status === 'in_progress') && !job.contractorId)
        .reduce((sum, job) => {
          const cost = job.estimatedCost?.max || job.estimatedCost?.min || 0;
          return sum + cost;
        }, 0) * multiplier;

      const completedContractorJobs = allJobs.filter(job => 
        job.status === 'completed' && job.contractorId && (!(job as any).paymentStatus || (job as any).paymentStatus === 'pending')
      );
      const owedToContractors = completedContractorJobs
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0) * multiplier;

      const subJobs = allJobs.filter(job => job.postedByContractor === true);
      const completedSubJobs = subJobs.filter(job => 
        job.status === 'completed' && (!(job as any).paymentStatus || (job as any).paymentStatus === 'pending')
      );
      const owedToSubcontractors = completedSubJobs
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0) * multiplier;

      const jobsWithPaymentSchedules = allJobs.filter(job => 
        job.status === 'assigned' || job.status === 'in_progress' || job.status === 'completed'
      );
      const drawScheduleRevenue = (jobsWithPaymentSchedules.length * 2 * 5 + jobsWithPaymentSchedules.length * 20) * multiplier;
      const jobPostingRevenue = allJobs.length * 20 * multiplier;
      const platformRevenue = jobPostingRevenue + drawScheduleRevenue;

      const first300Count = 300;
      const year1Territories = demoScale === 'actual' ? totalClaimed : YEAR_1_TERRITORY_TARGET;
      const paidTerritories = Math.max(0, year1Territories - first300Count);
      const territoryRevenue = paidTerritories * 12.99 * multiplier;

      const partnerEarnings = platformRevenue * 0.1 * multiplier;

      const newData = {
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
      };
      
      setRevenueData(newData);
      if (!baseData && demoMode) {
        setBaseData(newData);
      }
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
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
            Revenue Dashboard
          </h2>
          <p className="text-muted-foreground">
            Track platform revenue, escrow, and payouts {demoMode && <span className="text-green-600 font-semibold">• LIVE</span>}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant={demoMode ? 'default' : 'outline'}
            onClick={() => setDemoMode(!demoMode)}
            className={`flex items-center gap-2 ${demoMode ? 'bg-green-600 hover:bg-green-700' : ''}`}
          >
            <TestTube className="w-4 h-4" />
            {demoMode ? '🟢 LIVE DEMO' : 'Start Live Demo'}
          </Button>
          {demoMode && (
            <>
              <Select value={demoSpeed.toString()} onValueChange={(v) => setDemoSpeed(parseInt(v))}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1x Speed (Real-time)</SelectItem>
                  <SelectItem value="2">2x Speed</SelectItem>
                  <SelectItem value="5">5x Speed</SelectItem>
                  <SelectItem value="10">10x Speed</SelectItem>
                  <SelectItem value="25">25x Speed</SelectItem>
                  <SelectItem value="50">50x Speed</SelectItem>
                  <SelectItem value="100">100x Speed</SelectItem>
                  <SelectItem value="250">250x Speed</SelectItem>
                  <SelectItem value="500">500x Speed</SelectItem>
                </SelectContent>
              </Select>
              <Badge className="bg-green-500 text-white animate-pulse">
                {demoSpeed === 1 ? 'Real-time' : `${demoSpeed}x speed`} • Updates every {Math.max(500, Math.round(1000 / demoSpeed))}ms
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
                <strong>LIVE DEMO MODE ACTIVE:</strong> Revenue metrics growing continuously at {demoSpeed}x speed. Watch numbers increase in real-time!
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

      {/* Revenue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="glass-card border-2 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <Wallet className="w-5 h-5 text-primary" weight="duotone" />
                <p className="text-sm text-muted-foreground">Current Escrow</p>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(revenueData.escrow)}</p>
              <p className="text-xs text-muted-foreground mt-1">Funds held in escrow</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.1 }}
        >
          <Card className="glass-card border-2 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendUp className="w-5 h-5 text-blue-600" weight="duotone" />
                <p className="text-sm text-muted-foreground">Estimated Escrow</p>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(revenueData.estimatedEscrow)}</p>
              <p className="text-xs text-muted-foreground mt-1">Pending job value</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.2 }}
        >
          <Card className="glass-card border-2 border-green-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <CurrencyDollar className="w-5 h-5 text-green-600" weight="duotone" />
                <p className="text-sm text-muted-foreground">Platform Revenue</p>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(revenueData.platformRevenue)}</p>
              <p className="text-xs text-muted-foreground mt-1">Total platform earnings</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.3 }}
        >
          <Card className="glass-card border-2 border-purple-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <Bank className="w-5 h-5 text-purple-600" weight="duotone" />
                <p className="text-sm text-muted-foreground">Territory Revenue</p>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(revenueData.territoryRevenue)}</p>
              <p className="text-xs text-muted-foreground mt-1">Monthly recurring</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" weight="duotone" />
              Job Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Job Value</span>
              <span className="text-lg font-semibold">{formatCurrency(revenueData.totalJobs)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Completed Jobs</span>
              <span className="text-lg font-semibold">{revenueData.completedJobs.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active Jobs</span>
              <span className="text-lg font-semibold">{revenueData.activeJobs.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Pending Jobs</span>
              <span className="text-lg font-semibold">{revenueData.pendingJobs.toLocaleString()}</span>
            </div>
            {demoScale === 'actual' && (
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  {jobs.length} total jobs in system
                </p>
              </div>
            )}
            {demoScale !== 'actual' && (
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  {Math.round(jobs.length * scaleMultipliers[demoScale]).toLocaleString()} total jobs (projected)
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" weight="duotone" />
              Payouts & Earnings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Owed to Contractors</span>
              <span className="text-lg font-semibold">{formatCurrency(revenueData.owedToContractors)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Owed to Subcontractors</span>
              <span className="text-lg font-semibold">{formatCurrency(revenueData.owedToSubcontractors)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Partner Earnings</span>
              <span className="text-lg font-semibold">{formatCurrency(revenueData.partnerEarnings)}</span>
            </div>
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Total Payables</span>
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(revenueData.owedToContractors + revenueData.owedToSubcontractors)}
                </span>
              </div>
            </div>
            {demoScale === 'actual' && (
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  {contractors.length} contractors, {subcontractors.length} subcontractors
                </p>
              </div>
            )}
            {demoScale !== 'actual' && (
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  {Math.round(contractors.length * scaleMultipliers[demoScale]).toLocaleString()} contractors (projected)
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue Breakdown */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
            Revenue Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Platform Revenue Sources</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Job Posting Fees</span>
                  <span className="text-sm font-semibold">
                    {formatCurrency(revenueData.platformRevenue * 0.67)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Draw Schedule Fees</span>
                  <span className="text-sm font-semibold">
                    {formatCurrency(revenueData.platformRevenue * 0.33)}
                  </span>
                </div>
              </div>
              {demoScale === 'actual' && (
                <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                  Posting fees: {formatCurrency(jobs.length * 20 * scaleMultipliers[demoScale])}
                  <br />
                  Draw schedule fees: {formatCurrency(revenueData.platformRevenue - (jobs.length * 20 * scaleMultipliers[demoScale]))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Territory Stats */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary" weight="duotone" />
            Territory Revenue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Total claimed: {demoScale === 'actual' ? claimedTerritories : Math.round(claimedTerritories * scaleMultipliers[demoScale]).toLocaleString()}
                {demoScale !== 'actual' && ' (Year 1: 500 Sold)'}
              </span>
              <span className="text-sm font-semibold">
                Paid territories: {demoScale === 'actual' ? Math.max(0, claimedTerritories - 300) : Math.round(Math.max(0, claimedTerritories - 300) * scaleMultipliers[demoScale]).toLocaleString()}
              </span>
            </div>
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Monthly Recurring Revenue (MRR)</span>
                <span className="text-lg font-bold text-primary">{formatCurrency(revenueData.territoryRevenue)}</span>
              </div>
              {demoScale !== 'actual' && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Based on {Math.round(Math.max(0, claimedTerritories - 300) * scaleMultipliers[demoScale]).toLocaleString()} paid territories × $12.99/month
                </div>
              )}
            </div>
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Projected Annual Revenue</span>
                <span className="text-lg font-bold">{formatCurrency(revenueData.territoryRevenue * 12)}</span>
              </div>
            </div>
            {demoScale === 'actual' && (
              <div className="pt-2 border-t text-xs text-muted-foreground">
                Example: 200 paid territories = {formatCurrency(200 * 12.99)}/mo = {formatCurrency(200 * 12.99 * 12)}/yr
              </div>
            )}
            {demoScale !== 'actual' && (
              <div className="pt-2 border-t text-xs text-muted-foreground">
                Example: {Math.round(200 * scaleMultipliers[demoScale]).toLocaleString()} paid territories = {formatCurrency(200 * 12.99 * (demoScale === 'actual' ? 1 : scaleMultipliers[demoScale]))}/mo = {formatCurrency(200 * 12.99 * 12 * (demoScale === 'actual' ? 1 : scaleMultipliers[demoScale]))}/yr
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
