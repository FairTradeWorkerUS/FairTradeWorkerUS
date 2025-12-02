import { useState, useEffect } from 'react';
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
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

export function AdminRevenueDashboard() {
  const [revenueData, setRevenueData] = useState({
    escrow: 0,
    totalJobs: 0,
    owedToContractors: 0,
    owedToSubcontractors: 0,
    platformRevenue: 0,
    completedJobs: 0,
    activeJobs: 0,
    pendingJobs: 0,
  });
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [contractors, setContractors] = useState<User[]>([]);
  const [subcontractors, setSubcontractors] = useState<User[]>([]);

  useEffect(() => {
    loadRevenueData();
  }, []);

  const loadRevenueData = async () => {
    setLoading(true);
    try {
      // Load all jobs
      const allJobs = await dataStore.getJobs();
      setJobs(allJobs);

      // Load all users
      const allUsers = await dataStore.getUsers();
      const contractorUsers = allUsers.filter(u => u.role === 'contractor');
      const subcontractorUsers = allUsers.filter(u => u.role === 'subcontractor');
      setContractors(contractorUsers);
      setSubcontractors(subcontractorUsers);

      // Calculate revenue metrics
      const totalJobValue = allJobs.reduce((sum, job) => {
        const cost = job.actualCost || job.estimatedCost?.max || 0;
        return sum + cost;
      }, 0);

      // Escrow: Jobs that are in progress or completed but not paid out
      const escrowAmount = allJobs
        .filter(job => job.status === 'in_progress' || (job.status === 'completed' && !job.completedAt))
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0);

      // Owed to contractors: Completed jobs not yet paid
      const owedToContractors = allJobs
        .filter(job => job.status === 'completed' && job.contractorId)
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0) * 0.95; // 95% to contractor (5% platform fee for demo)

      // Owed to subcontractors: Sub-jobs completed but not paid
      const subJobs = allJobs.filter(job => job.postedByContractor === true);
      const owedToSubcontractors = subJobs
        .filter(job => job.status === 'completed')
        .reduce((sum, job) => {
          const cost = job.actualCost || job.estimatedCost?.max || 0;
          return sum + cost;
        }, 0) * 0.95; // 95% to subcontractor

      // Platform revenue: 5% of completed jobs + $20 posting fee per job
      const platformRevenue = (allJobs.length * 20) + // $20 per job posting
        (allJobs
          .filter(job => job.status === 'completed')
          .reduce((sum, job) => {
            const cost = job.actualCost || job.estimatedCost?.max || 0;
            return sum + (cost * 0.05); // 5% platform fee
          }, 0));

      setRevenueData({
        escrow: escrowAmount,
        totalJobs: totalJobValue,
        owedToContractors,
        owedToSubcontractors,
        platformRevenue,
        completedJobs: allJobs.filter(j => j.status === 'completed').length,
        activeJobs: allJobs.filter(j => j.status === 'in_progress').length,
        pendingJobs: allJobs.filter(j => j.status === 'posted' || j.status === 'bidding').length,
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
      <div>
        <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
          Revenue Dashboard
        </h2>
        <p className="text-muted-foreground">
          Track platform revenue, escrow, and payouts
        </p>
      </div>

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
              {jobs.length} total jobs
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
              {contractors.length} contractors
            </p>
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
              {subcontractors.length} subcontractors
            </p>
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
                From job posting fees and platform fees
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Breakdown</p>
              <p className="text-xs text-muted-foreground">
                Posting fees: {formatCurrency(jobs.length * 20)}
              </p>
              <p className="text-xs text-muted-foreground">
                Platform fees: {formatCurrency(revenueData.platformRevenue - (jobs.length * 20))}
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

