import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendUp, CheckCircle, CurrencyDollar } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import { getFirst300ClaimedZips } from '@/lib/first300';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [claimedTerritories, setClaimedTerritories] = useState(0);

  useEffect(() => {
    loadData();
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

  const metrics = useMemo(() => {
    const contractors = users.filter(u => u.role === 'contractor');
    const homeowners = users.filter(u => u.role === 'homeowner');
    const completedJobs = jobs.filter(j => j.status === 'completed');
    const activeJobs = jobs.filter(j => j.status === 'in_progress' || j.status === 'assigned');
    const pendingJobs = jobs.filter(j => j.status === 'posted');

    const totalJobValue = jobs.reduce((sum, job) => {
      const cost = job.estimatedCost?.max || job.estimatedCost?.min || 0;
      return sum + cost;
    }, 0);

    const platformRevenue = completedJobs.length * 20;
    const territoryRevenue = Math.max(0, claimedTerritories - 300) * 7.99;
    const totalRevenue = platformRevenue + territoryRevenue;

    return {
      totalUsers: users.length,
      contractors: contractors.length,
      homeowners: homeowners.length,
      totalJobs: jobs.length,
      completedJobs: completedJobs.length,
      activeJobs: activeJobs.length,
      pendingJobs: pendingJobs.length,
      totalJobValue,
      platformRevenue,
      territoryRevenue,
      totalRevenue,
      avgJobValue: completedJobs.length > 0 ? totalJobValue / completedJobs.length : 0,
      completionRate: jobs.length > 0 ? (completedJobs.length / jobs.length) * 100 : 0,
    };
  }, [jobs, users, claimedTerritories]);

  const consolidatedData = useMemo(
    () => [
      { label: 'Baseline', revenue: metrics.totalRevenue, jobs: metrics.totalJobs, users: metrics.totalUsers },
      { label: 'Active', revenue: metrics.platformRevenue + metrics.territoryRevenue * 0.5, jobs: metrics.activeJobs, users: metrics.contractors + metrics.homeowners },
      { label: 'Pipeline', revenue: metrics.platformRevenue * 0.3 + metrics.territoryRevenue * 0.2, jobs: metrics.pendingJobs, users: metrics.homeowners },
      { label: 'Completed', revenue: metrics.platformRevenue, jobs: metrics.completedJobs, users: metrics.contractors },
    ],
    [metrics]
  );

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
    <div className="space-y-6 p-6 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen max-w-full mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">Unified live metrics in one view</p>
        </div>
        <Badge className="bg-green-500 text-white px-4 py-2 text-sm">
          <CheckCircle className="w-4 h-4 mr-2" weight="fill" />
          System Operational
        </Badge>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className="border-2 shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-2xl">
              <CurrencyDollar className="w-6 h-6 text-primary" weight="duotone" />
              Platform Overview
            </CardTitle>
            <CardDescription>Revenue, jobs, and users consolidated in a single graph</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex flex-wrap gap-4 mb-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary/70"></span>
                Revenue {formatCurrency(metrics.totalRevenue)}
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500/70"></span>
                Jobs {metrics.totalJobs.toLocaleString()}
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500/70"></span>
                Users {metrics.totalUsers.toLocaleString()}
              </span>
              <span className="flex items-center gap-2">
                <TrendUp className="w-4 h-4 text-green-500" weight="duotone" />
                Completion {metrics.completionRate.toFixed(1)}%
              </span>
            </div>

            <div className="h-[420px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={consolidatedData} margin={{ top: 16, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" opacity={0.4} />
                  <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" />
                  <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => formatCurrency(v)} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="hsl(var(--muted-foreground))"
                    tickFormatter={(v) => v.toLocaleString()}
                  />
                  <Tooltip formatter={(val: any, name) => (name === 'Revenue' ? formatCurrency(val) : val.toLocaleString())} />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="jobs"
                    name="Jobs"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="users"
                    name="Users"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
