import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBar,
  FileText,
  Download,
  Calendar,
  SlidersHorizontal,
  TrendUp,
  TrendDown,
  CurrencyDollar,
  Users,
  Briefcase,
  CheckCircle,
  Clock,
  ChartBar,
  ChartPie,
  ChartLine
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface Report {
  id: string;
  name: string;
  type: 'financial' | 'performance' | 'customer' | 'operational';
  dateRange: string;
  generatedDate: string;
  status: 'ready' | 'generating' | 'error';
  size: string;
}

export function ReportingSuite() {
  const [reports, setReports] = useState<Report[]>([
    {
      id: '1',
      name: 'Monthly Financial Report - January 2025',
      type: 'financial',
      dateRange: '2025-01-01 to 2025-01-31',
      generatedDate: '2025-01-31',
      status: 'ready',
      size: '2.4 MB',
    },
    {
      id: '2',
      name: 'Performance Dashboard - Q4 2024',
      type: 'performance',
      dateRange: '2024-10-01 to 2024-12-31',
      generatedDate: '2025-01-01',
      status: 'ready',
      size: '1.8 MB',
    },
    {
      id: '3',
      name: 'Customer Analysis Report',
      type: 'customer',
      dateRange: '2024-12-01 to 2025-01-31',
      generatedDate: '2025-01-20',
      status: 'ready',
      size: '3.2 MB',
    },
  ]);

  const [reportType, setReportType] = useState('all');
  const [dateRange, setDateRange] = useState('30d');

  const financialMetrics = {
    totalRevenue: 125000,
    totalExpenses: 45000,
    netProfit: 80000,
    growthRate: 15.5,
    averageJobValue: 8500,
    topService: 'Kitchen Remodel',
  };

  const performanceMetrics = {
    jobsCompleted: 45,
    jobsInProgress: 12,
    averageCompletionTime: '4.2 days',
    customerSatisfaction: 4.8,
    onTimeRate: 94.5,
    repeatCustomerRate: 42,
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ChartBar className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Reporting Suite</h1>
              </div>
              <p className="text-muted-foreground">
                Generate comprehensive reports and analytics for your business
              </p>
            </div>
            <PushableButton size="lg" color="#008bf8">
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </PushableButton>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="reports">Saved Reports</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">Total Revenue</h3>
                  <CurrencyDollar className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-3xl font-bold mb-2">${financialMetrics.totalRevenue.toLocaleString()}</p>
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <TrendUp className="w-4 h-4" />
                  <span>+{financialMetrics.growthRate}% from last month</span>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">Jobs Completed</h3>
                  <CheckCircle className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold mb-2">{performanceMetrics.jobsCompleted}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{performanceMetrics.jobsInProgress} in progress</span>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">Customer Satisfaction</h3>
                  <Users className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-3xl font-bold mb-2">{performanceMetrics.customerSatisfaction}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Based on {performanceMetrics.jobsCompleted} reviews</span>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">Net Profit</h3>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-3xl font-bold mb-2">${financialMetrics.netProfit.toLocaleString()}</p>
                <div className="text-sm text-muted-foreground">
                  Revenue: ${financialMetrics.totalRevenue.toLocaleString()} | Expenses: ${financialMetrics.totalExpenses.toLocaleString()}
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">On-Time Rate</h3>
                  <Clock className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold mb-2">{performanceMetrics.onTimeRate}%</p>
                <Progress value={performanceMetrics.onTimeRate} className="mt-2" />
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">Repeat Customer Rate</h3>
                  <Users className="w-5 h-5 text-orange-500" />
                </div>
                <p className="text-3xl font-bold mb-2">{performanceMetrics.repeatCustomerRate}%</p>
                <div className="text-sm text-muted-foreground">
                  Industry average: 28%
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Financial Tab */}
          <TabsContent value="financial">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Financial Reports</h2>
                <div className="flex gap-2">
                  <Select value={dateRange} onValueChange={setDateRange}>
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
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-bold mb-4">Revenue Breakdown</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Job Revenue</span>
                      <span className="font-semibold">${(financialMetrics.totalRevenue * 0.85).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Recurring Revenue</span>
                      <span className="font-semibold">${(financialMetrics.totalRevenue * 0.10).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Other Revenue</span>
                      <span className="font-semibold">${(financialMetrics.totalRevenue * 0.05).toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between font-bold">
                      <span>Total Revenue</span>
                      <span>${financialMetrics.totalRevenue.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold mb-4">Expense Breakdown</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Labor Costs</span>
                      <span className="font-semibold">${(financialMetrics.totalExpenses * 0.60).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Materials</span>
                      <span className="font-semibold">${(financialMetrics.totalExpenses * 0.25).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Overhead</span>
                      <span className="font-semibold">${(financialMetrics.totalExpenses * 0.15).toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between font-bold">
                      <span>Total Expenses</span>
                      <span>${financialMetrics.totalExpenses.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-primary/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold mb-1">Net Profit</h3>
                    <p className="text-sm text-muted-foreground">Revenue - Expenses</p>
                  </div>
                  <p className="text-3xl font-bold text-green-600">
                    ${financialMetrics.netProfit.toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Performance Metrics</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold mb-4">Job Metrics</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Jobs Completed</span>
                        <span className="font-bold">{performanceMetrics.jobsCompleted}</span>
                      </div>
                      <Progress value={(performanceMetrics.jobsCompleted / 50) * 100} />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Average Completion Time</span>
                        <span className="font-bold">{performanceMetrics.averageCompletionTime}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Industry average: 5.5 days
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>On-Time Rate</span>
                        <span className="font-bold">{performanceMetrics.onTimeRate}%</span>
                      </div>
                      <Progress value={performanceMetrics.onTimeRate} />
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold mb-4">Customer Metrics</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Customer Satisfaction</span>
                        <span className="font-bold">{performanceMetrics.customerSatisfaction}/5.0</span>
                      </div>
                      <Progress value={(performanceMetrics.customerSatisfaction / 5) * 100} />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Repeat Customer Rate</span>
                        <span className="font-bold">{performanceMetrics.repeatCustomerRate}%</span>
                      </div>
                      <Progress value={performanceMetrics.repeatCustomerRate} />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Average Job Value</span>
                        <span className="font-bold">${financialMetrics.averageJobValue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Saved Reports Tab */}
          <TabsContent value="reports">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Saved Reports</h2>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                {reports.map((report) => (
                  <div key={report.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-5 h-5 text-primary" />
                          <h3 className="font-semibold">{report.name}</h3>
                          <Badge variant="outline">{report.type}</Badge>
                          {report.status === 'ready' && (
                            <Badge className="bg-green-500">Ready</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{report.dateRange}</span>
                          <span>Generated: {new Date(report.generatedDate).toLocaleDateString()}</span>
                          <span>{report.size}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
