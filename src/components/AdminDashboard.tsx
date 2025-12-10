import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CurrencyDollar,
  Users,
  Briefcase,
  ChartLine,
  TrendUp,
  Wallet,
  Globe,
  Rocket,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  Bank,
  Play,
  Pause,
  XCircle as StopIcon,
  Sparkle,
  Lightning,
  Trophy,
  Calendar,
  Database,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import { getFirst300ClaimedZips } from '@/lib/first300';
import { AdminRevenueDashboard } from './AdminRevenueDashboard';
import GrowthSimulator from './AdminDashboard/GrowthSimulator';
import MissionControlCenter from './AdminDashboard/MissionControlCenter';
import TacticalMissionControl from './AdminDashboard/TacticalMissionControl';

type DemoScale = 'actual' | '100' | '1k' | '10k' | '50k' | '100k' | '250k' | '500k' | '1m';

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [claimedTerritories, setClaimedTerritories] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    loadData();
    // Auto-refresh every 2 seconds for real-time updates
    const interval = setInterval(() => {
      loadData();
      setRefreshKey((k) => k + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [allJobs, allUsers, claims] = await Promise.all([
        dataStore.getJobs(),
        dataStore.getUsers(),
        getFirst300ClaimedZips(),
      ]);
      setJobs(allJobs);
      setUsers(allUsers);
      setClaimedTerritories(claims.length);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate key metrics
  const metrics = useMemo(() => {
    const contractors = users.filter(u => u.role === 'contractor');
    const homeowners = users.filter(u => u.role === 'homeowner');
    const subcontractors = users.filter(u => u.role === 'subcontractor');
    const operators = users.filter(u => u.role === 'operator');
    
    const completedJobs = jobs.filter(j => j.status === 'completed');
    const activeJobs = jobs.filter(j => j.status === 'in_progress' || j.status === 'assigned');
    const pendingJobs = jobs.filter(j => j.status === 'posted');
    
    const totalJobValue = jobs.reduce((sum, job) => {
      const cost = job.estimatedCost?.max || job.estimatedCost?.min || 0;
      return sum + cost;
    }, 0);

    // All revenue streams
    const platformFees = completedJobs.length * 20; // $20 per completed job
    const installmentFees = Math.floor(completedJobs.length * 0.15) * 30; // 15% use installments, $30 each
    const territorySubscriptions = Math.max(0, claimedTerritories - 300) * 7.99; // $7.99/month after first 300
    const territoryOneTime = Math.max(0, claimedTerritories - 300) * 79; // $79 one-time fee per paid territory
    const platformRevenue = platformFees + installmentFees;
    const territoryRevenue = territorySubscriptions + territoryOneTime;
    const totalRevenue = platformRevenue + territoryRevenue;

    return {
      totalUsers: users.length,
      contractors: contractors.length,
      homeowners: homeowners.length,
      subcontractors: subcontractors.length,
      operators: operators.length,
      totalJobs: jobs.length,
      completedJobs: completedJobs.length,
      activeJobs: activeJobs.length,
      pendingJobs: pendingJobs.length,
      totalJobValue,
      platformFees,
      installmentFees,
      platformRevenue,
      territorySubscriptions,
      territoryOneTime,
      territoryRevenue,
      totalRevenue,
      avgJobValue: completedJobs.length > 0 ? totalJobValue / completedJobs.length : 0,
      completionRate: jobs.length > 0 ? (completedJobs.length / jobs.length) * 100 : 0,
    };
  }, [jobs, users, claimedTerritories]);

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(2)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${Math.round(amount)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Complete platform overview and management
          </p>
        </div>
        <Badge className="bg-green-500 text-white px-4 py-2 text-sm">
          <CheckCircle className="w-4 h-4 mr-2" weight="fill" />
          System Operational
        </Badge>
      </div>

      {/* Key Metrics - Top Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 shadow-lg hover:shadow-xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-primary/20">
                  <CurrencyDollar className="w-6 h-6 text-primary" weight="duotone" />
                </div>
                <Badge className="bg-green-500 text-white">
                  <TrendUp className="w-3 h-3 mr-1" />
                  Live
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Total Revenue</p>
              <motion.p
                key={`revenue-value-${metrics.totalRevenue}`}
                initial={{ scale: 1.1, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="text-3xl font-bold mb-2"
              >
                {formatCurrency(metrics.totalRevenue)}
              </motion.p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>Platform Fees: {formatCurrency(metrics.platformFees)}</span>
                <span>Installments: {formatCurrency(metrics.installmentFees)}</span>
                <span>Territory Sub: {formatCurrency(metrics.territorySubscriptions)}</span>
                <span>Territory One-Time: {formatCurrency(metrics.territoryOneTime)}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          key={`users-${refreshKey}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
        >
          <Card className="border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-blue-500/10 shadow-lg hover:shadow-xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-blue-500/20">
                  <Users className="w-6 h-6 text-blue-600" weight="duotone" />
                </div>
                <Badge className="bg-blue-500 text-white">{metrics.totalUsers}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Total Users</p>
              <motion.p
                key={`users-value-${metrics.totalUsers}`}
                initial={{ scale: 1.1, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="text-3xl font-bold mb-2"
              >
                {metrics.totalUsers.toLocaleString()}
              </motion.p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{metrics.contractors} contractors</span>
                <span>{metrics.homeowners} homeowners</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          key={`jobs-${refreshKey}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
        >
          <Card className="border-2 border-green-500/30 bg-gradient-to-br from-green-500/5 to-green-500/10 shadow-lg hover:shadow-xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-green-500/20">
                  <Briefcase className="w-6 h-6 text-green-600" weight="duotone" />
                </div>
                <Badge className="bg-green-500 text-white">{metrics.totalJobs}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Total Jobs</p>
              <motion.p
                key={`jobs-value-${metrics.totalJobs}`}
                initial={{ scale: 1.1, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="text-3xl font-bold mb-2"
              >
                {metrics.totalJobs.toLocaleString()}
              </motion.p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="text-green-600">{metrics.completedJobs} completed</span>
                <span className="text-blue-600">{metrics.activeJobs} active</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          key={`territories-${refreshKey}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
        >
          <Card className="border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/5 to-purple-500/10 shadow-lg hover:shadow-xl transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-purple-500/20">
                  <Globe className="w-6 h-6 text-purple-600" weight="duotone" />
                </div>
                <Badge className="bg-purple-500 text-white">{claimedTerritories}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-1 font-medium">Territories</p>
              <motion.p
                key={`territories-value-${claimedTerritories}`}
                initial={{ scale: 1.1, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="text-3xl font-bold mb-2"
              >
                {claimedTerritories.toLocaleString()}
              </motion.p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{Math.max(0, claimedTerritories - 300)} paid</span>
                <span>{Math.min(300, claimedTerritories)} free</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Revenue Simulator - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card className="border-2 shadow-xl">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl flex items-center gap-3">
              <Rocket className="w-6 h-6 text-primary" weight="duotone" />
              Real-Time Revenue Simulator
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Live platform revenue tracking with realistic business modeling
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <AdminRevenueDashboard />
          </CardContent>
        </Card>
      </motion.div>

      {/* Growth Simulator - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="mt-6"
      >
        <GrowthSimulator
          currentMetrics={{
            contractors: metrics.contractors,
            homeowners: metrics.homeowners,
            completedJobs: metrics.completedJobs,
            platformFees: metrics.platformRevenue,
            territorySubscriptions: metrics.territoryRevenue,
            // Note: GrowthSimulator receives aggregated values
          }}
        />
      </motion.div>

      {/* Mission Control Center - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="mt-6"
      >
        <Card className="border-2 shadow-xl overflow-hidden">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl flex items-center gap-3">
              <Database className="w-6 h-6 text-primary" weight="duotone" />
              Mission Control Center
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Enterprise operations dashboard with real-time monitoring, ML model serving, and system health
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 p-0">
            <MissionControlCenter />
          </CardContent>
        </Card>
      </motion.div>

      {/* Tactical Mission Control - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7, ease: [0.4, 0, 0.2, 1] }}
        className="mt-6"
      >
        <Card className="border-2 shadow-xl overflow-hidden">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl flex items-center gap-3">
              <Lightning className="w-6 h-6 text-primary" weight="duotone" />
              Tactical Mission Control
            </CardTitle>
            <CardDescription className="text-base mt-2">
              High-performance operations dashboard with optimized rendering, virtualized streams, and real-time monitoring
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 p-0">
            <div className="h-[600px]">
              <TacticalMissionControl />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Platform Performance - Two Column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Card className="border-2 shadow-lg h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <ChartLine className="w-5 h-5 text-primary" weight="duotone" />
                Platform Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">Job Completion Rate</span>
                  <span className="text-xl font-bold">{metrics.completionRate.toFixed(1)}%</span>
                </div>
                <Progress value={metrics.completionRate} className="h-3" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">Average Job Value</span>
                  <span className="text-xl font-bold">{formatCurrency(metrics.avgJobValue)}</span>
                </div>
                <Progress value={Math.min(100, (metrics.avgJobValue / 10000) * 100)} className="h-3" />
              </div>
              <div className="grid grid-cols-2 gap-6 pt-6 border-t">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Active Jobs</p>
                  <p className="text-2xl font-bold text-blue-600">{metrics.activeJobs}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pending Jobs</p>
                  <p className="text-2xl font-bold text-yellow-600">{metrics.pendingJobs}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
        >
          <Card className="border-2 shadow-lg h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Users className="w-5 h-5 text-primary" weight="duotone" />
                User Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/20">
                      <Briefcase className="w-5 h-5 text-primary" weight="duotone" />
                    </div>
                    <span className="font-semibold text-base">Contractors</span>
                  </div>
                  <span className="text-2xl font-bold">{metrics.contractors}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-blue-500/20">
                      <Users className="w-5 h-5 text-blue-600" weight="duotone" />
                    </div>
                    <span className="font-semibold text-base">Homeowners</span>
                  </div>
                  <span className="text-2xl font-bold">{metrics.homeowners}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-green-500/20">
                      <Briefcase className="w-5 h-5 text-green-600" weight="duotone" />
                    </div>
                    <span className="font-semibold text-base">Subcontractors</span>
                  </div>
                  <span className="text-2xl font-bold">{metrics.subcontractors}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-purple-500/20">
                      <Globe className="w-5 h-5 text-purple-600" weight="duotone" />
                    </div>
                    <span className="font-semibold text-base">Territory Operators</span>
                  </div>
                  <span className="text-2xl font-bold">{metrics.operators}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Revenue Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.7 }}
      >
        <Card className="border-2 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Bank className="w-5 h-5 text-primary" weight="duotone" />
              Revenue Breakdown
            </CardTitle>
            <CardDescription>Detailed revenue sources and projections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-primary/20">
                    <CurrencyDollar className="w-6 h-6 text-primary" weight="duotone" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Platform Fees</p>
                    <p className="text-3xl font-bold">{formatCurrency(metrics.platformRevenue)}</p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>Platform Fees: {formatCurrency(metrics.platformFees)}</p>
                  <p>Installment Fees: {formatCurrency(metrics.installmentFees)}</p>
                  <p>${20} per job × {metrics.completedJobs} completed</p>
                </div>
              </div>

              <div className="p-6 rounded-xl border-2 border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-purple-500/10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-purple-500/20">
                    <Globe className="w-6 h-6 text-purple-600" weight="duotone" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Territory Subscriptions</p>
                    <p className="text-3xl font-bold">{formatCurrency(metrics.territoryRevenue)}</p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>Subscriptions: {formatCurrency(metrics.territorySubscriptions)}</p>
                  <p>One-Time Fees: {formatCurrency(metrics.territoryOneTime)}</p>
                  <p>{Math.max(0, claimedTerritories - 300)} paid territories</p>
                </div>
              </div>

              <div className="p-6 rounded-xl border-2 border-green-500/20 bg-gradient-to-br from-green-500/5 to-green-500/10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-green-500/20">
                    <Trophy className="w-6 h-6 text-green-600" weight="duotone" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-3xl font-bold">{formatCurrency(metrics.totalRevenue)}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Combined platform and territory revenue
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Stats Footer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
      >
        <Card className="border-2">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">{metrics.completedJobs}</p>
                <p className="text-sm text-muted-foreground mt-1">Completed Jobs</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{metrics.activeJobs}</p>
                <p className="text-sm text-muted-foreground mt-1">Active Jobs</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{formatCurrency(metrics.avgJobValue)}</p>
                <p className="text-sm text-muted-foreground mt-1">Avg Job Value</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{metrics.completionRate.toFixed(0)}%</p>
                <p className="text-sm text-muted-foreground mt-1">Completion Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

