import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Calculator,
  CurrencyDollar,
  Users,
  TrendingUp,
  Calendar,
  ChartLine,
  Target,
  Sparkle,
  CheckCircle,
  ArrowUp,
  Clock
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface LifetimeValueCalculatorProps {
  userRole?: 'homeowner' | 'contractor' | 'operator';
  segmentBy?: 'all' | 'high-value' | 'frequent' | 'new';
}

interface CustomerLTV {
  userId: string;
  userName: string;
  totalRevenue: number;
  averageOrderValue: number;
  purchaseFrequency: number;
  customerLifespan: number; // in months
  ltv: number;
  ltvToCacRatio: number; // LTV to Customer Acquisition Cost
  category: 'champion' | 'loyal' | 'at-risk' | 'new';
}

interface LTVAnalysis {
  overall: {
    averageLTV: number;
    medianLTV: number;
    totalLTV: number;
    customerCount: number;
  };
  customers: CustomerLTV[];
  segments: {
    champion: CustomerLTV[];
    loyal: CustomerLTV[];
    atRisk: CustomerLTV[];
    new: CustomerLTV[];
  };
  insights: string[];
  recommendations: string[];
}

export function LifetimeValueCalculator({ 
  userRole = 'contractor',
  segmentBy = 'all'
}: LifetimeValueCalculatorProps) {
  const [analysis, setAnalysis] = useState<LTVAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'customers' | 'segments' | 'insights'>('overview');
  const [cac, setCac] = useState(50); // Customer Acquisition Cost

  useEffect(() => {
    loadLTVData();
  }, [userRole, segmentBy, cac]);

  const loadLTVData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      // Get customers
      let customers: User[] = [];
      let customerJobs: Record<string, Job[]> = {};
      
      if (userRole === 'contractor') {
        const homeownerIds = new Set(allJobs.map(j => j.homeownerId));
        customers = allUsers.filter(u => homeownerIds.has(u.id));
        
        customers.forEach(customer => {
          customerJobs[customer.id] = allJobs.filter(j => j.homeownerId === customer.id);
        });
      } else {
        const contractorIds = new Set(allJobs.filter(j => j.contractorId).map(j => j.contractorId!));
        customers = allUsers.filter(u => contractorIds.has(u.id));
        
        customers.forEach(customer => {
          customerJobs[customer.id] = allJobs.filter(j => j.contractorId === customer.id);
        });
      }

      // Calculate LTV for each customer
      const customerLTVs: CustomerLTV[] = [];
      const now = new Date();
      
      customers.forEach(customer => {
        const jobs = customerJobs[customer.id] || [];
        const completedJobs = jobs.filter(j => j.status === 'completed');
        
        if (completedJobs.length === 0) return;
        
        // Calculate metrics
        const totalRevenue = completedJobs.reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
        
        const averageOrderValue = totalRevenue / completedJobs.length;
        const purchaseFrequency = completedJobs.length;
        
        // Calculate customer lifespan (time from first to last job)
        const jobDates = completedJobs.map(j => new Date(j.completedAt || j.createdAt)).sort((a, b) => a.getTime() - b.getTime());
        const firstJob = jobDates[0];
        const lastJob = jobDates[jobDates.length - 1];
        const lifespanDays = (lastJob.getTime() - firstJob.getTime()) / (1000 * 60 * 60 * 24);
        const customerLifespan = lifespanDays > 0 ? lifespanDays / 30 : 1; // in months
        
        // Calculate LTV: Average Order Value × Purchase Frequency × Customer Lifespan
        const ltv = averageOrderValue * purchaseFrequency * customerLifespan;
        const ltvToCacRatio = cac > 0 ? ltv / cac : 0;
        
        // Categorize customer
        let category: CustomerLTV['category'] = 'new';
        if (ltv > 50000 && purchaseFrequency > 5) {
          category = 'champion';
        } else if (ltv > 20000 && purchaseFrequency > 3) {
          category = 'loyal';
        } else if (ltv < 5000 || purchaseFrequency < 2) {
          category = 'at-risk';
        } else {
          category = 'new';
        }
        
        customerLTVs.push({
          userId: customer.id,
          userName: customer.name,
          totalRevenue,
          averageOrderValue,
          purchaseFrequency,
          customerLifespan,
          ltv,
          ltvToCacRatio,
          category
        });
      });
      
      // Sort by LTV
      customerLTVs.sort((a, b) => b.ltv - a.ltv);
      
      // Calculate overall metrics
      const averageLTV = customerLTVs.length > 0
        ? customerLTVs.reduce((sum, c) => sum + c.ltv, 0) / customerLTVs.length
        : 0;
      
      const sortedLTVs = [...customerLTVs].sort((a, b) => a.ltv - b.ltv);
      const medianLTV = sortedLTVs.length > 0
        ? sortedLTVs[Math.floor(sortedLTVs.length / 2)].ltv
        : 0;
      
      const totalLTV = customerLTVs.reduce((sum, c) => sum + c.ltv, 0);
      
      // Segment customers
      const segments = {
        champion: customerLTVs.filter(c => c.category === 'champion'),
        loyal: customerLTVs.filter(c => c.category === 'loyal'),
        atRisk: customerLTVs.filter(c => c.category === 'at-risk'),
        new: customerLTVs.filter(c => c.category === 'new')
      };
      
      // Generate insights
      const insights: string[] = [];
      
      if (averageLTV > 50000) {
        insights.push(`High average LTV: $${Math.round(averageLTV).toLocaleString()} - excellent customer value`);
      } else if (averageLTV < 10000) {
        insights.push(`Low average LTV: $${Math.round(averageLTV).toLocaleString()} - focus on increasing value`);
      }
      
      if (segments.champion.length > 0) {
        insights.push(`${segments.champion.length} champion customers with LTV > $50k`);
      }
      
      if (segments.atRisk.length > customerLTVs.length * 0.3) {
        insights.push(`High percentage of at-risk customers: ${((segments.atRisk.length / customerLTVs.length) * 100).toFixed(0)}%`);
      }
      
      const avgLTVToCac = customerLTVs.length > 0
        ? customerLTVs.reduce((sum, c) => sum + c.ltvToCacRatio, 0) / customerLTVs.length
        : 0;
      
      if (avgLTVToCac > 3) {
        insights.push(`Strong LTV:CAC ratio: ${avgLTVToCac.toFixed(1)}:1 - healthy unit economics`);
      } else if (avgLTVToCac < 1) {
        insights.push(`Poor LTV:CAC ratio: ${avgLTVToCac.toFixed(1)}:1 - customers not profitable`);
      }
      
      // Generate recommendations
      const recommendations: string[] = [];
      
      if (segments.champion.length > 0) {
        recommendations.push(`Prioritize ${segments.champion.length} champion customers - highest value segment`);
      }
      
      if (segments.atRisk.length > 0) {
        recommendations.push(`Implement retention strategies for ${segments.atRisk.length} at-risk customers`);
      }
      
      if (avgLTVToCac < 3) {
        recommendations.push('Focus on increasing customer lifetime value or reducing acquisition costs');
      }
      
      if (segments.new.length > customerLTVs.length * 0.4) {
        recommendations.push('Many new customers - focus on converting to repeat business');
      }
      
      if (recommendations.length === 0) {
        recommendations.push('Maintain current customer relationships');
        recommendations.push('Continue focusing on high-value customers');
      }

      setAnalysis({
        overall: {
          averageLTV,
          medianLTV,
          totalLTV,
          customerCount: customerLTVs.length
        },
        customers: customerLTVs,
        segments,
        insights,
        recommendations
      });
    } catch (error) {
      console.error('Failed to load LTV data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Calculator className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No LTV data available</p>
        </CardContent>
      </Card>
    );
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'champion': return 'bg-purple-500/10 border-purple-500/20 text-purple-600';
      case 'loyal': return 'bg-blue-500/10 border-blue-500/20 text-blue-600';
      case 'at-risk': return 'bg-red-500/10 border-red-500/20 text-red-600';
      default: return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600';
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'champion': return <Badge className="bg-purple-500">Champion</Badge>;
      case 'loyal': return <Badge className="bg-blue-500">Loyal</Badge>;
      case 'at-risk': return <Badge className="bg-red-500">At Risk</Badge>;
      default: return <Badge variant="secondary">New</Badge>;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" weight="duotone" />
          Lifetime Value Calculator
          <Badge variant="secondary">{analysis.overall.customerCount} customers</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Metrics */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Average LTV</p>
              <p className="text-3xl font-bold">${Math.round(analysis.overall.averageLTV).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Median LTV</p>
              <p className="text-3xl font-bold">${Math.round(analysis.overall.medianLTV).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total LTV</p>
              <p className="text-3xl font-bold">${Math.round(analysis.overall.totalLTV).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg LTV:CAC</p>
              <p className="text-3xl font-bold">
                {analysis.customers.length > 0
                  ? (analysis.customers.reduce((sum, c) => sum + c.ltvToCacRatio, 0) / analysis.customers.length).toFixed(1)
                  : '0'
                }:1
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="segments">Segments</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Segment Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(analysis.segments).map(([key, segment]) => (
                <div key={key} className={`p-4 rounded-lg border-2 ${getCategoryColor(key)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold capitalize">{key.replace('-', ' ')}</h4>
                    {getCategoryBadge(key as any)}
                  </div>
                  <p className="text-2xl font-bold mb-1">{segment.length}</p>
                  <p className="text-xs opacity-75">customers</p>
                  {segment.length > 0 && (
                    <p className="text-xs mt-2">
                      Avg LTV: ${Math.round(segment.reduce((sum, c) => sum + c.ltv, 0) / segment.length).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="customers" className="space-y-4 mt-6">
            {analysis.customers.slice(0, 20).map((customer, index) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{customer.userName}</h4>
                    <p className="text-xs text-muted-foreground">
                      {customer.purchaseFrequency} jobs • {customer.customerLifespan.toFixed(1)} months
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${Math.round(customer.ltv).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">LTV</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                    <p className="font-semibold">${Math.round(customer.totalRevenue).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Order Value</p>
                    <p className="font-semibold">${Math.round(customer.averageOrderValue).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">LTV:CAC</p>
                    <p className="font-semibold">{customer.ltvToCacRatio.toFixed(1)}:1</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {getCategoryBadge(customer.category)}
                  <Progress value={(customer.ltv / analysis.overall.averageLTV) * 100} className="flex-1 h-2" />
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="segments" className="space-y-4 mt-6">
            {Object.entries(analysis.segments).map(([key, segment]) => (
              <div key={key} className={`p-4 rounded-lg border-2 ${getCategoryColor(key)}`}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-lg capitalize">{key.replace('-', ' ')}</h4>
                  <Badge>{segment.length} customers</Badge>
                </div>
                
                {segment.length > 0 ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Avg LTV</p>
                        <p className="font-bold">${Math.round(segment.reduce((sum, c) => sum + c.ltv, 0) / segment.length).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Total Value</p>
                        <p className="font-bold">${Math.round(segment.reduce((sum, c) => sum + c.ltv, 0)).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Avg Frequency</p>
                        <p className="font-bold">{segment.reduce((sum, c) => sum + c.purchaseFrequency, 0) / segment.length}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Avg Lifespan</p>
                        <p className="font-bold">{segment.reduce((sum, c) => sum + c.customerLifespan, 0) / segment.length}mo</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm opacity-75">No customers in this segment</p>
                )}
              </div>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {analysis.insights.length > 0 && (
              <div className="space-y-2 mb-4">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Target className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            )}
            
            {analysis.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {analysis.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

