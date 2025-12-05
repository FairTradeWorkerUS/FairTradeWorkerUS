import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Users,
  UserCircle,
  Star,
  TrendingUp,
  Target,
  Sparkle,
  ChartPie
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface CustomerSegmentationProps {
  userRole?: 'homeowner' | 'contractor' | 'operator';
  segmentBy?: 'value' | 'frequency' | 'recency' | 'all';
}

interface Segment {
  name: string;
  description: string;
  customers: User[];
  metrics: {
    count: number;
    totalValue: number;
    averageValue: number;
    frequency: number;
    avgRating: number;
  };
  color: string;
}

interface CustomerSegments {
  segments: Segment[];
  overall: {
    totalCustomers: number;
    totalValue: number;
    averageValue: number;
  };
  insights: string[];
  recommendations: string[];
}

export function CustomerSegmentation({
  userRole = 'contractor',
  segmentBy = 'all'
}: CustomerSegmentationProps) {
  const [segments, setSegments] = useState<CustomerSegments | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'segments' | 'insights'>('overview');

  useEffect(() => {
    loadSegments();
  }, [userRole, segmentBy]);

  const loadSegments = async () => {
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

      // Calculate customer metrics
      const customerMetrics = customers.map(customer => {
        const jobs = customerJobs[customer.id] || [];
        const completedJobs = jobs.filter(j => j.status === 'completed');
        
        const totalValue = completedJobs.reduce((sum, job) => {
          const cost = job.estimatedCost || job.actualCost;
          if (!cost) return sum;
          const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return sum + (typeof value === 'number' ? value : 0);
        }, 0);
        
        const averageValue = completedJobs.length > 0 ? totalValue / completedJobs.length : 0;
        const frequency = completedJobs.length;
        
        const ratings = completedJobs
          .map(j => j.rating?.overallScore)
          .filter((r): r is number => r !== null && typeof r === 'number');
        const avgRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : 0;
        
        const lastJob = completedJobs.length > 0
          ? completedJobs.sort((a, b) => new Date(b.completedAt || b.createdAt).getTime() - new Date(a.completedAt || a.createdAt).getTime())[0]
          : null;
        const recency = lastJob
          ? (Date.now() - new Date(lastJob.completedAt || lastJob.createdAt).getTime()) / (1000 * 60 * 60 * 24)
          : Infinity;

        return {
          customer,
          totalValue,
          averageValue,
          frequency,
          avgRating,
          recency
        };
      });

      // Segment customers
      const segmentList: Segment[] = [];

      // Champions (high value, high frequency)
      const champions = customerMetrics.filter(c => c.totalValue > 50000 && c.frequency > 5);
      if (champions.length > 0) {
        segmentList.push({
          name: 'Champions',
          description: 'High-value, frequent customers',
          customers: champions.map(c => c.customer),
          metrics: {
            count: champions.length,
            totalValue: champions.reduce((sum, c) => sum + c.totalValue, 0),
            averageValue: champions.reduce((sum, c) => sum + c.averageValue, 0) / champions.length,
            frequency: champions.reduce((sum, c) => sum + c.frequency, 0) / champions.length,
            avgRating: champions.reduce((sum, c) => sum + c.avgRating, 0) / champions.length
          },
          color: 'purple'
        });
      }

      // Loyal Customers (moderate value, high frequency)
      const loyal = customerMetrics.filter(c => 
        c.totalValue > 20000 && c.frequency > 3 && 
        !champions.some(ch => ch.customer.id === c.customer.id)
      );
      if (loyal.length > 0) {
        segmentList.push({
          name: 'Loyal Customers',
          description: 'Regular customers with good value',
          customers: loyal.map(c => c.customer),
          metrics: {
            count: loyal.length,
            totalValue: loyal.reduce((sum, c) => sum + c.totalValue, 0),
            averageValue: loyal.reduce((sum, c) => sum + c.averageValue, 0) / loyal.length,
            frequency: loyal.reduce((sum, c) => sum + c.frequency, 0) / loyal.length,
            avgRating: loyal.reduce((sum, c) => sum + c.avgRating, 0) / loyal.length
          },
          color: 'blue'
        });
      }

      // Potential Loyalists (high value, low frequency)
      const potentialLoyalists = customerMetrics.filter(c => 
        c.totalValue > 30000 && c.frequency <= 3 &&
        !champions.some(ch => ch.customer.id === c.customer.id) &&
        !loyal.some(l => l.customer.id === c.customer.id)
      );
      if (potentialLoyalists.length > 0) {
        segmentList.push({
          name: 'Potential Loyalists',
          description: 'High-value customers with growth potential',
          customers: potentialLoyalists.map(c => c.customer),
          metrics: {
            count: potentialLoyalists.length,
            totalValue: potentialLoyalists.reduce((sum, c) => sum + c.totalValue, 0),
            averageValue: potentialLoyalists.reduce((sum, c) => sum + c.averageValue, 0) / potentialLoyalists.length,
            frequency: potentialLoyalists.reduce((sum, c) => sum + c.frequency, 0) / potentialLoyalists.length,
            avgRating: potentialLoyalists.reduce((sum, c) => sum + c.avgRating, 0) / potentialLoyalists.length
          },
          color: 'green'
        });
      }

      // At Risk (moderate value, declining frequency)
      const atRisk = customerMetrics.filter(c => 
        c.totalValue > 10000 && c.frequency > 1 && c.recency > 90 &&
        !champions.some(ch => ch.customer.id === c.customer.id) &&
        !loyal.some(l => l.customer.id === c.customer.id) &&
        !potentialLoyalists.some(p => p.customer.id === c.customer.id)
      );
      if (atRisk.length > 0) {
        segmentList.push({
          name: 'At Risk',
          description: 'Customers with declining engagement',
          customers: atRisk.map(c => c.customer),
          metrics: {
            count: atRisk.length,
            totalValue: atRisk.reduce((sum, c) => sum + c.totalValue, 0),
            averageValue: atRisk.reduce((sum, c) => sum + c.averageValue, 0) / atRisk.length,
            frequency: atRisk.reduce((sum, c) => sum + c.frequency, 0) / atRisk.length,
            avgRating: atRisk.reduce((sum, c) => sum + c.avgRating, 0) / atRisk.length
          },
          color: 'red'
        });
      }

      // New Customers
      const newCustomers = customerMetrics.filter(c => 
        c.frequency === 1 &&
        !champions.some(ch => ch.customer.id === c.customer.id) &&
        !loyal.some(l => l.customer.id === c.customer.id) &&
        !potentialLoyalists.some(p => p.customer.id === c.customer.id) &&
        !atRisk.some(a => a.customer.id === c.customer.id)
      );
      if (newCustomers.length > 0) {
        segmentList.push({
          name: 'New Customers',
          description: 'First-time customers',
          customers: newCustomers.map(c => c.customer),
          metrics: {
            count: newCustomers.length,
            totalValue: newCustomers.reduce((sum, c) => sum + c.totalValue, 0),
            averageValue: newCustomers.reduce((sum, c) => sum + c.averageValue, 0) / newCustomers.length,
            frequency: 1,
            avgRating: newCustomers.reduce((sum, c) => sum + c.avgRating, 0) / newCustomers.length
          },
          color: 'yellow'
        });
      }

      // Calculate overall metrics
      const totalCustomers = customers.length;
      const totalValue = customerMetrics.reduce((sum, c) => sum + c.totalValue, 0);
      const averageValue = totalCustomers > 0 ? totalValue / totalCustomers : 0;

      // Generate insights
      const insights: string[] = [];
      
      if (champions.length > 0) {
        insights.push(`${champions.length} champion customers - focus on retention and upselling`);
      }
      
      if (atRisk.length > totalCustomers * 0.2) {
        insights.push(`High percentage of at-risk customers: ${((atRisk.length / totalCustomers) * 100).toFixed(0)}%`);
      }
      
      if (newCustomers.length > totalCustomers * 0.3) {
        insights.push(`Many new customers: ${newCustomers.length} - focus on conversion to repeat business`);
      }

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (champions.length > 0) {
        recommendations.push('Prioritize champion customers with VIP treatment');
        recommendations.push('Offer exclusive deals to champions');
      }
      
      if (atRisk.length > 0) {
        recommendations.push(`Re-engage ${atRisk.length} at-risk customers with special offers`);
      }
      
      if (potentialLoyalists.length > 0) {
        recommendations.push(`Convert ${potentialLoyalists.length} potential loyalists with targeted campaigns`);
      }
      
      if (newCustomers.length > 0) {
        recommendations.push(`Onboard ${newCustomers.length} new customers to encourage repeat business`);
      }

      if (recommendations.length === 0) {
        recommendations.push('Customer segments are well-balanced');
        recommendations.push('Continue monitoring and adjusting strategies');
      }

      setSegments({
        segments: segmentList,
        overall: {
          totalCustomers,
          totalValue,
          averageValue
        },
        insights,
        recommendations
      });
    } catch (error) {
      console.error('Failed to load segments:', error);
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

  if (!segments) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No segmentation data available</p>
        </CardContent>
      </Card>
    );
  }

  const getSegmentColor = (color: string) => {
    switch (color) {
      case 'purple': return 'bg-purple-500/10 border-purple-500/20 text-purple-600';
      case 'blue': return 'bg-blue-500/10 border-blue-500/20 text-blue-600';
      case 'green': return 'bg-green-500/10 border-green-500/20 text-green-600';
      case 'red': return 'bg-red-500/10 border-red-500/20 text-red-600';
      default: return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" weight="duotone" />
          Customer Segmentation
          <Badge variant="secondary">{segments.overall.totalCustomers} customers</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Metrics */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Customers</p>
              <p className="text-3xl font-bold">{segments.overall.totalCustomers}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Value</p>
              <p className="text-3xl font-bold">${Math.round(segments.overall.totalValue).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Average Value</p>
              <p className="text-3xl font-bold">${Math.round(segments.overall.averageValue).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="segments">Segments</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {segments.segments.slice(0, 4).map((segment, index) => (
                <div key={index} className={`p-4 rounded-lg border-2 ${getSegmentColor(segment.color)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{segment.name}</h4>
                    <Badge>{segment.metrics.count}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{segment.description}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Total Value</p>
                      <p className="font-bold">${Math.round(segment.metrics.totalValue).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Avg Value</p>
                      <p className="font-bold">${Math.round(segment.metrics.averageValue).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="segments" className="space-y-4 mt-6">
            {segments.segments.map((segment, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${getSegmentColor(segment.color)}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-lg">{segment.name}</h4>
                    <p className="text-xs text-muted-foreground">{segment.description}</p>
                  </div>
                  <Badge>{segment.metrics.count} customers</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Total Value</p>
                    <p className="text-xl font-bold">${Math.round(segment.metrics.totalValue).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Value</p>
                    <p className="text-xl font-bold">${Math.round(segment.metrics.averageValue).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Frequency</p>
                    <p className="text-xl font-bold">{segment.metrics.frequency.toFixed(1)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Rating</p>
                    <p className="text-xl font-bold">{segment.metrics.avgRating.toFixed(1)}</p>
                  </div>
                </div>
                
                <Progress 
                  value={(segment.metrics.count / segments.overall.totalCustomers) * 100} 
                  className="h-2" 
                />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {segments.insights.length > 0 && (
              <div className="space-y-2 mb-4">
                {segments.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Target className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            )}
            {segments.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {segments.recommendations.map((rec, index) => (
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
