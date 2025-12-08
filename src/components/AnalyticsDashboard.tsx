import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBar,
  TrendUp,
  TrendDown,
  Users,
  Briefcase,
  CurrencyDollar,
  Calendar,
  MapPin,
  Star,
  Clock,
  Target,
  ArrowUp,
  ArrowDown,
  Download,
  SlidersHorizontal,
  CheckCircle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { EnhancedExport } from './EnhancedExport';

interface Metric {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down';
  icon: any;
}

interface ChartData {
  month: string;
  value: number;
  previousValue: number;
}

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('overview');

  const metrics: Metric[] = [
    {
      label: 'Total Revenue',
      value: '$124,500',
      change: 12.5,
      trend: 'up',
      icon: CurrencyDollar,
    },
    {
      label: 'Active Jobs',
      value: 45,
      change: 8.3,
      trend: 'up',
      icon: Briefcase,
    },
    {
      label: 'Completed Jobs',
      value: 234,
      change: 15.2,
      trend: 'up',
      icon: CheckCircle,
    },
    {
      label: 'Average Rating',
      value: 4.8,
      change: 0.3,
      trend: 'up',
      icon: Star,
    },
    {
      label: 'Response Time',
      value: '2.4h',
      change: -5.1,
      trend: 'down',
      icon: Clock,
    },
    {
      label: 'New Clients',
      value: 28,
      change: 22.1,
      trend: 'up',
      icon: Users,
    },
  ];

  const revenueData: ChartData[] = [
    { month: 'Jul', value: 85000, previousValue: 78000 },
    { month: 'Aug', value: 92000, previousValue: 85000 },
    { month: 'Sep', value: 98000, previousValue: 92000 },
    { month: 'Oct', value: 105000, previousValue: 98000 },
    { month: 'Nov', value: 112000, previousValue: 105000 },
    { month: 'Dec', value: 118000, previousValue: 112000 },
    { month: 'Jan', value: 124500, previousValue: 118000 },
  ];

  const topServices = [
    { service: 'Kitchen Remodel', jobs: 45, revenue: 2025000, growth: 15.2 },
    { service: 'Roofing', jobs: 38, revenue: 456000, growth: 8.5 },
    { service: 'Bathroom Renovation', jobs: 32, revenue: 896000, growth: 12.3 },
    { service: 'Electrical', jobs: 28, revenue: 196000, growth: 5.8 },
    { service: 'Plumbing', jobs: 24, revenue: 144000, growth: 9.1 },
  ];

  const topLocations = [
    { location: 'Austin, TX', jobs: 89, revenue: 4450000, growth: 18.5 },
    { location: 'Dallas, TX', jobs: 76, revenue: 3800000, growth: 12.3 },
    { location: 'Houston, TX', jobs: 65, revenue: 3250000, growth: 9.8 },
    { location: 'San Antonio, TX', jobs: 52, revenue: 2600000, growth: 15.6 },
  ];

  const performanceMetrics = [
    { metric: 'Job Completion Rate', value: 98.5, target: 95, status: 'exceeded' },
    { metric: 'On-Time Delivery', value: 94.2, target: 90, status: 'exceeded' },
    { metric: 'Customer Satisfaction', value: 4.8, target: 4.5, status: 'exceeded' },
    { metric: 'Response Rate', value: 96.8, target: 95, status: 'exceeded' },
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Analytics Dashboard"
              description="Track your business performance with comprehensive analytics. Monitor revenue, jobs, ratings, and key metrics to make data-driven decisions."
              features={[
                "Revenue trends and growth tracking",
                "Job completion and performance metrics",
                "Service category and location analytics",
                "Customer satisfaction and ratings",
                "Response time and efficiency metrics"
              ]}
              linkTo="#help"
              linkText="Learn about analytics"
              variant="guide"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ChartBar className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Analytics Dashboard</h1>
                  <HelpIcon
                    content="View comprehensive business analytics including revenue, jobs, ratings, and performance metrics. Use filters to analyze different time periods."
                    title="Analytics Dashboard"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
              </div>
              <p className="text-muted-foreground">
                Comprehensive insights into your business performance
              </p>
            </div>
            <div className="flex gap-2">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <EnhancedExport
                data={useMemo(() => ({
                  metrics,
                  revenueData,
                  topServices,
                  topLocations,
                  performanceMetrics,
                  timeRange,
                }), [metrics, revenueData, topServices, topLocations, performanceMetrics, timeRange])}
                filename={`analytics-${timeRange}-${new Date().toISOString().split('T')[0]}`}
                title="Analytics Report"
                formats={['csv', 'json', 'pdf', 'print']}
                variant="button"
              />
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {metrics.map((metric, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{metric.label}</span>
                  <HelpIcon
                    content={`${metric.label}: ${typeof metric.value === 'string' ? metric.value : metric.value.toLocaleString()}. ${metric.trend === 'up' ? 'Increased' : 'Decreased'} by ${Math.abs(metric.change)}% compared to previous period.`}
                    title={metric.label}
                    variant="tooltip"
                    size="sm"
                  />
                </div>
                <metric.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-end justify-between">
                <p className="text-3xl font-bold">{metric.value}</p>
                <div className={`flex items-center gap-1 text-sm ${
                  metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.trend === 'up' ? (
                    <ArrowUp className="w-4 h-4" />
                  ) : (
                    <ArrowDown className="w-4 h-4" />
                  )}
                  <span>{Math.abs(metric.change)}%</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="space-y-6">
          <TabsList className="flex flex-wrap gap-2">
            <TabsTrigger value="overview" className="flex-shrink-0">
              Overview
              <HelpIcon
                content="High-level overview of all key metrics and trends at a glance."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="revenue" className="flex-shrink-0">
              Revenue
              <HelpIcon
                content="Detailed revenue analytics including trends, growth, and breakdowns by service and location."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="services" className="flex-shrink-0">
              Services
              <HelpIcon
                content="Performance metrics by service category. See which services generate the most revenue and jobs."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="locations" className="flex-shrink-0">
              Locations
              <HelpIcon
                content="Geographic analytics showing job distribution and revenue by location."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex-shrink-0">
              Performance
              <HelpIcon
                content="Key performance indicators including completion rates, on-time delivery, and customer satisfaction."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6">Revenue Trend</h2>
                <div className="space-y-4">
                  {revenueData.map((data, index) => {
                    const maxValue = Math.max(...revenueData.map(d => d.value));
                    const percentage = (data.value / maxValue) * 100;
                    return (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{data.month}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">
                              ${data.previousValue.toLocaleString()}
                            </span>
                            <span className="text-sm font-bold">
                              ${data.value.toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-3">
                          <div
                            className="bg-primary h-3 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Performance Metrics */}
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6">Performance Metrics</h2>
                <div className="space-y-4">
                  {performanceMetrics.map((perf, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">{perf.metric}</span>
                        <Badge className={perf.status === 'exceeded' ? 'bg-green-500' : 'bg-yellow-500'}>
                          {perf.status === 'exceeded' ? 'Exceeded' : 'On Track'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="w-full bg-muted rounded-full h-2 mb-1">
                            <div
                              className={`h-2 rounded-full ${
                                perf.status === 'exceeded' ? 'bg-green-500' : 'bg-primary'
                              }`}
                              style={{ width: `${(perf.value / perf.target) * 100}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Target: {perf.target}</span>
                            <span className="font-bold">Current: {perf.value}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Revenue Tab */}
          <TabsContent value="revenue">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Revenue Breakdown</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">Job Revenue</p>
                      <p className="text-sm text-muted-foreground">From completed projects</p>
                    </div>
                    <p className="text-2xl font-bold">$118,000</p>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">Recurring Revenue</p>
                      <p className="text-sm text-muted-foreground">Territory subscriptions</p>
                    </div>
                    <p className="text-2xl font-bold">$4,500</p>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-semibold">Other Revenue</p>
                      <p className="text-sm text-muted-foreground">Referrals, etc.</p>
                    </div>
                    <p className="text-2xl font-bold">$2,000</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Revenue Forecast</h2>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">Next Month</span>
                      <span className="font-bold">$132,000</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: '85%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">Next Quarter</span>
                      <span className="font-bold">$395,000</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: '78%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">Next Year</span>
                      <span className="font-bold">$1.58M</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: '65%' }} />
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Top Performing Services</h2>
              <div className="space-y-4">
                {topServices.map((service, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold">{service.service}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span>{service.jobs} jobs</span>
                          <span>${service.revenue.toLocaleString()} revenue</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendUp className="w-4 h-4" />
                          <span className="font-bold">+{service.growth}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${(service.jobs / topServices[0].jobs) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Locations Tab */}
          <TabsContent value="locations">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Performance by Location</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {topLocations.map((location, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-bold">{location.location}</h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Jobs</span>
                        <span className="font-semibold">{location.jobs}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Revenue</span>
                        <span className="font-semibold">${location.revenue.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Growth</span>
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendUp className="w-4 h-4" />
                          <span className="font-semibold">+{location.growth}%</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Efficiency Metrics</h2>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span>Average Job Duration</span>
                      <span className="font-bold">4.2 days</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Industry average: 5.5 days
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span>Jobs per Month</span>
                      <span className="font-bold">15.2</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Target: 12 jobs/month
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span>Revenue per Job</span>
                      <span className="font-bold">$2,767</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Up 8.3% from last month
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Quality Metrics</h2>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span>Customer Satisfaction</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold">4.8/5</span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Based on 234 reviews
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span>Repeat Customer Rate</span>
                      <span className="font-bold">42%</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Industry average: 28%
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span>Referral Rate</span>
                      <span className="font-bold">35%</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Customers who refer others
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
