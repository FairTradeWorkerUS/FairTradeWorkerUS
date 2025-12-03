import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TestTube } from '@phosphor-icons/react';
import {
  Users,
  Briefcase,
  CurrencyDollar,
  TrendUp,
  TrendDown,
  ChartBar,
  MapPin,
  Star,
  Info,
} from '@phosphor-icons/react';
import type { Analytics } from '@/lib/types';

type DemoScale = 'actual' | '100' | '1k' | '10k' | '50k' | '100k' | '250k' | '500k' | '1m';

interface AnalyticsDashboardProps {
  analytics: Analytics;
}

export function AnalyticsDashboard({ analytics }: AnalyticsDashboardProps) {
  const [demoScale, setDemoScale] = useState<DemoScale>(() => {
    // Get from localStorage to sync with AdminRevenueDashboard
    const stored = localStorage.getItem('admin-demo-scale');
    return (stored as DemoScale) || 'actual';
  });

  // Calculate multiplier based on demo scale
  const multiplier = useMemo(() => {
    const baseUsers = analytics.totalUsers || 1;
    return demoScale === 'actual' ? 1 :
      demoScale === '100' ? 100 / baseUsers :
      demoScale === '1k' ? 1000 / baseUsers :
      demoScale === '10k' ? 10000 / baseUsers :
      demoScale === '50k' ? 50000 / baseUsers :
      demoScale === '100k' ? 100000 / baseUsers :
      demoScale === '250k' ? 250000 / baseUsers :
      demoScale === '500k' ? 500000 / baseUsers :
      1000000 / baseUsers;
  }, [demoScale, analytics.totalUsers]);

  // Scale analytics data
  const scaledAnalytics = useMemo(() => {
    return {
      ...analytics,
      totalUsers: Math.round(analytics.totalUsers * multiplier),
      totalContractors: Math.round(analytics.totalContractors * multiplier),
      totalHomeowners: Math.round(analytics.totalHomeowners * multiplier),
      totalOperators: Math.round(analytics.totalOperators * multiplier),
      totalJobs: Math.round(analytics.totalJobs * multiplier),
      completedJobs: Math.round(analytics.completedJobs * multiplier),
      totalRevenue: analytics.totalRevenue * multiplier,
      topStates: analytics.topStates.map(s => ({ ...s, jobs: Math.round(s.jobs * multiplier) })),
      topServices: analytics.topServices.map(s => ({ ...s, count: Math.round(s.count * multiplier) })),
      revenueByMonth: analytics.revenueByMonth.map(m => ({ ...m, revenue: m.revenue * multiplier })),
      learningMetrics: {
        ...analytics.learningMetrics,
        totalPredictions: Math.round(analytics.learningMetrics.totalPredictions * multiplier),
      },
    };
  }, [analytics, multiplier]);

  const handleScaleChange = (scale: DemoScale) => {
    setDemoScale(scale);
    localStorage.setItem('admin-demo-scale', scale);
  };
  const stats = [
    {
      label: 'Total Users',
      value: scaledAnalytics.totalUsers.toLocaleString(),
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      trend: '+12.5%',
      trendUp: true,
    },
    {
      label: 'Active Contractors',
      value: scaledAnalytics.totalContractors.toLocaleString(),
      icon: Star,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
      trend: '+8.3%',
      trendUp: true,
    },
    {
      label: 'Total Jobs',
      value: scaledAnalytics.totalJobs.toLocaleString(),
      icon: Briefcase,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      trend: '+15.7%',
      trendUp: true,
    },
    {
      label: 'Total Revenue',
      value: `$${(scaledAnalytics.totalRevenue / 1000000).toFixed(2)}M`,
      icon: CurrencyDollar,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      trend: '+23.4%',
      trendUp: true,
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-bold">Analytics Dashboard</h2>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Analytics help">
                    <Info className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs">
                    View real-time platform metrics including user growth, job completion rates, and revenue trends
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-muted-foreground">Platform performance and insights</p>
        </div>
        <div className="flex items-center gap-3">
          <TestTube className="w-5 h-5 text-muted-foreground" />
          <Select value={demoScale} onValueChange={(v) => handleScaleChange(v as DemoScale)}>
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
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-sm px-4 py-2 cursor-help">
                  Last updated: {new Date().toLocaleDateString()}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Data refreshes automatically every hour</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </motion.div>

      {demoScale !== 'actual' && (
        <Card className="bg-blue-500/10 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TestTube className="w-5 h-5 text-blue-600" />
              <p className="text-sm text-blue-600">
                <strong>Demo Mode:</strong> Showing projected metrics for {
                  demoScale === '100' ? '100' :
                  demoScale === '1k' ? '1,000' :
                  demoScale === '10k' ? '10,000' :
                  demoScale === '50k' ? '50,000' :
                  demoScale === '100k' ? '100,000' :
                  demoScale === '250k' ? '250,000' :
                  demoScale === '500k' ? '500,000' :
                  '1,000,000'
                } users
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trendUp ? TrendUp : TrendDown;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card p-6 border-0 bg-transparent">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} weight="duotone" />
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendIcon
                        className={`w-4 h-4 ${
                          stat.trendUp ? 'text-accent' : 'text-destructive'
                        }`}
                        weight="bold"
                      />
                      <span
                        className={`text-sm font-medium ${
                          stat.trendUp ? 'text-accent' : 'text-destructive'
                        }`}
                      >
                        {stat.trend}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass-card p-6 border-0 bg-transparent">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" weight="duotone" />
                <h3 className="text-xl font-bold">Top States by Jobs</h3>
              </div>

              <div className="space-y-3">
                {scaledAnalytics.topStates.map((state, index) => (
                  <div key={state.state} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="w-8 h-8 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <span className="font-medium">{state.state}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{
                            width: `${(state.jobs / scaledAnalytics.topStates[0].jobs) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-16 text-right">
                        {state.jobs.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="glass-card p-6 border-0 bg-transparent">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ChartBar className="w-5 h-5 text-secondary" weight="duotone" />
                <h3 className="text-xl font-bold">Top Services</h3>
              </div>

              <div className="space-y-3">
                {scaledAnalytics.topServices.map((service, index) => (
                  <div key={service.service} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="w-8 h-8 flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <span className="font-medium">{service.service}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div
                          className="bg-secondary h-2 rounded-full"
                          style={{
                            width: `${(service.count / scaledAnalytics.topServices[0].count) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-16 text-right">
                        {service.count.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="glass-card p-6 border-0 bg-transparent">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CurrencyDollar className="w-5 h-5 text-accent" weight="duotone" />
              <h3 className="text-xl font-bold">Revenue by Month</h3>
            </div>

            <div className="space-y-2">
              {scaledAnalytics.revenueByMonth.map((month) => (
                <div key={month.month} className="flex items-center justify-between">
                  <span className="font-medium w-24">{month.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-muted rounded-full h-3">
                      <div
                        className="bg-accent h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${
                            (month.revenue / Math.max(...scaledAnalytics.revenueByMonth.map((m) => m.revenue))) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-semibold w-24 text-right">
                    ${(month.revenue / 1000).toFixed(1)}K
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card p-6 border-0 bg-transparent">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Completion Rate</p>
            <p className="text-3xl font-bold">
              {((scaledAnalytics.completedJobs / scaledAnalytics.totalJobs) * 100).toFixed(1)}%
            </p>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-accent h-2 rounded-full"
                style={{ width: `${(scaledAnalytics.completedJobs / scaledAnalytics.totalJobs) * 100}%` }}
              />
            </div>
          </div>
        </Card>

        <Card className="glass-card p-6 border-0 bg-transparent">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Average Job Value</p>
            <p className="text-3xl font-bold">
              ${scaledAnalytics.averageJobValue.toLocaleString()}
            </p>
            <p className="text-sm text-accent">+18% from last month</p>
          </div>
        </Card>

        <Card className="glass-card p-6 border-0 bg-transparent">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Homeowner to Contractor Ratio</p>
            <p className="text-3xl font-bold">
              {scaledAnalytics.totalContractors > 0 ? (scaledAnalytics.totalHomeowners / scaledAnalytics.totalContractors).toFixed(1) : '0.0'}:1
            </p>
            <p className="text-sm text-muted-foreground">
              {scaledAnalytics.totalHomeowners.toLocaleString()} homeowners
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
