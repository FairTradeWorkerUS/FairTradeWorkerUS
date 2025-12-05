import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Users,
  User,
  ChartPie,
  TrendingUp,
  Star,
  CurrencyDollar,
  Calendar,
  MapPin,
  Briefcase,
  Sparkle,
  Target,
  Warning
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User as UserType } from '@/lib/types';

interface CustomerSegmentationProps {
  userRole?: 'homeowner' | 'contractor' | 'operator';
  segmentBy?: 'value' | 'frequency' | 'recency' | 'all';
}

interface Segment {
  id: string;
  name: string;
  description: string;
  count: number;
  percentage: number;
  characteristics: {
    averageValue: number;
    averageFrequency: number;
    averageRating: number;
    totalRevenue: number;
  };
  recommendations: string[];
  color: string;
}

interface Segmentation {
  segments: Segment[];
  totalCustomers: number;
  insights: string[];
}

export function CustomerSegmentation({ 
  userRole = 'contractor',
  segmentBy = 'all'
}: CustomerSegmentationProps) {
  const [segmentation, setSegmentation] = useState<Segmentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'segments' | 'insights'>('overview');

  useEffect(() => {
    loadSegmentation();
  }, [userRole, segmentBy]);

  const loadSegmentation = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      // Get customers (homeowners for contractors, contractors for homeowners)
      let customers: UserType[] = [];
      let customerJobs: Record<string, Job[]> = {};
      
      if (userRole === 'contractor') {
        // Get homeowners who posted jobs
        const homeownerIds = new Set(allJobs.map(j => j.homeownerId));
        customers = allUsers.filter(u => homeownerIds.has(u.id));
        
        customers.forEach(customer => {
          customerJobs[customer.id] = allJobs.filter(j => j.homeownerId === customer.id);
        });
      } else {
        // Get contractors who completed jobs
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
        const frequency = jobs.length;
        const recency = jobs.length > 0
          ? (Date.now() - new Date(jobs[jobs.length - 1].createdAt).getTime()) / (1000 * 60 * 60 * 24)
          : Infinity;
        
        const ratings = completedJobs
          .map(j => j.rating?.overallScore)
          .filter((r): r is number => r !== null && typeof r === 'number');
        const averageRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : 0;

        return {
          customer,
          jobs,
          totalValue,
          averageValue,
          frequency,
          recency,
          averageRating
        };
      });

      // Segment customers
      const segments: Segment[] = [];
      
      // High Value Segment
      const highValue = customerMetrics.filter(c => c.totalValue >= 10000);
      segments.push({
        id: 'high-value',
        name: 'High Value',
        description: 'Customers with $10k+ total value',
        count: highValue.length,
        percentage: customers.length > 0 ? (highValue.length / customers.length) * 100 : 0,
        characteristics: {
          averageValue: highValue.length > 0
            ? highValue.reduce((sum, c) => sum + c.averageValue, 0) / highValue.length
            : 0,
          averageFrequency: highValue.length > 0
            ? highValue.reduce((sum, c) => sum + c.frequency, 0) / highValue.length
            : 0,
          averageRating: highValue.length > 0
            ? highValue.reduce((sum, c) => sum + c.averageRating, 0) / highValue.length
            : 0,
          totalRevenue: highValue.reduce((sum, c) => sum + c.totalValue, 0)
        },
        recommendations: [
          'Prioritize these customers for premium service',
          'Offer exclusive services or discounts',
          'Maintain regular communication'
        ],
        color: 'purple'
      });

      // Frequent Segment
      const frequent = customerMetrics.filter(c => c.frequency >= 5 && c.totalValue < 10000);
      segments.push({
        id: 'frequent',
        name: 'Frequent',
        description: 'Customers with 5+ jobs but < $10k value',
        count: frequent.length,
        percentage: customers.length > 0 ? (frequent.length / customers.length) * 100 : 0,
        characteristics: {
          averageValue: frequent.length > 0
            ? frequent.reduce((sum, c) => sum + c.averageValue, 0) / frequent.length
            : 0,
          averageFrequency: frequent.length > 0
            ? frequent.reduce((sum, c) => sum + c.frequency, 0) / frequent.length
            : 0,
          averageRating: frequent.length > 0
            ? frequent.reduce((sum, c) => sum + c.averageRating, 0) / frequent.length
            : 0,
          totalRevenue: frequent.reduce((sum, c) => sum + c.totalValue, 0)
        },
        recommendations: [
          'Encourage larger projects',
          'Bundle services for value',
          'Build loyalty programs'
        ],
        color: 'blue'
      });

      // Regular Segment
      const regular = customerMetrics.filter(c => c.frequency >= 2 && c.frequency < 5 && c.totalValue < 10000);
      segments.push({
        id: 'regular',
        name: 'Regular',
        description: 'Customers with 2-4 jobs',
        count: regular.length,
        percentage: customers.length > 0 ? (regular.length / customers.length) * 100 : 0,
        characteristics: {
          averageValue: regular.length > 0
            ? regular.reduce((sum, c) => sum + c.averageValue, 0) / regular.length
            : 0,
          averageFrequency: regular.length > 0
            ? regular.reduce((sum, c) => sum + c.frequency, 0) / regular.length
            : 0,
          averageRating: regular.length > 0
            ? regular.reduce((sum, c) => sum + c.averageRating, 0) / regular.length
            : 0,
          totalRevenue: regular.reduce((sum, c) => sum + c.totalValue, 0)
        },
        recommendations: [
          'Nurture relationships',
          'Offer follow-up services',
          'Request referrals'
        ],
        color: 'green'
      });

      // New/Occasional Segment
      const newCustomers = customerMetrics.filter(c => c.frequency === 1);
      segments.push({
        id: 'new',
        name: 'New/Occasional',
        description: 'Customers with 1 job',
        count: newCustomers.length,
        percentage: customers.length > 0 ? (newCustomers.length / customers.length) * 100 : 0,
        characteristics: {
          averageValue: newCustomers.length > 0
            ? newCustomers.reduce((sum, c) => sum + c.averageValue, 0) / newCustomers.length
            : 0,
          averageFrequency: 1,
          averageRating: newCustomers.length > 0
            ? newCustomers.reduce((sum, c) => sum + c.averageRating, 0) / newCustomers.length
            : 0,
          totalRevenue: newCustomers.reduce((sum, c) => sum + c.totalValue, 0)
        },
        recommendations: [
          'Follow up after completion',
          'Request feedback and reviews',
          'Offer return customer discounts'
        ],
        color: 'yellow'
      });

      // Generate insights
      const insights: string[] = [];
      
      if (highValue.length > 0) {
        insights.push(`${highValue.length} high-value customers generate ${((highValue.reduce((sum, c) => sum + c.totalValue, 0) / customerMetrics.reduce((sum, c) => sum + c.totalValue, 0)) * 100).toFixed(0)}% of revenue`);
      }
      
      if (frequent.length > frequent.length * 0.5) {
        insights.push('High percentage of frequent customers - strong retention');
      }
      
      if (newCustomers.length > customers.length * 0.4) {
        insights.push('Many new customers - focus on conversion to repeat business');
      }

      setSegmentation({
        segments,
        totalCustomers: customers.length,
        insights
      });
    } catch (error) {
      console.error('Failed to load segmentation:', error);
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

  if (!segmentation) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No segmentation data available</p>
        </CardContent>
      </Card>
    );
  }

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'purple': return 'bg-purple-500/10 border-purple-500/20 text-purple-600';
      case 'blue': return 'bg-blue-500/10 border-blue-500/20 text-blue-600';
      case 'green': return 'bg-green-500/10 border-green-500/20 text-green-600';
      case 'yellow': return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600';
      default: return 'bg-gray-500/10 border-gray-500/20';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartPie className="w-5 h-5 text-primary" weight="duotone" />
          Customer Segmentation
          <Badge variant="secondary">{segmentation.totalCustomers} customers</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="segments">Segments</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {segmentation.segments.map((segment, index) => (
                <div key={index} className={`p-4 rounded-lg ${getColorClasses(segment.color)} border-2`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-sm">{segment.name}</h4>
                    <Badge>{segment.count}</Badge>
                  </div>
                  <p className="text-xs opacity-75 mb-2">{segment.description}</p>
                  <Progress value={segment.percentage} className="h-2" />
                  <p className="text-xs mt-1">{segment.percentage.toFixed(1)}% of customers</p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="segments" className="space-y-4 mt-6">
            {segmentation.segments.map((segment, index) => (
              <div key={index} className={`p-4 rounded-lg ${getColorClasses(segment.color)} border-2`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-lg">{segment.name}</h4>
                    <p className="text-sm opacity-75">{segment.description}</p>
                  </div>
                  <Badge>{segment.count} customers ({segment.percentage.toFixed(1)}%)</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Value</p>
                    <p className="font-bold">${Math.round(segment.characteristics.averageValue).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Frequency</p>
                    <p className="font-bold">{segment.characteristics.averageFrequency.toFixed(1)} jobs</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Avg Rating</p>
                    <p className="font-bold">{segment.characteristics.averageRating.toFixed(1)}/5</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
                    <p className="font-bold">${Math.round(segment.characteristics.totalRevenue).toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="pt-3 border-t">
                  <p className="text-xs font-medium mb-2">Recommendations:</p>
                  <ul className="space-y-1">
                    {segment.recommendations.map((rec, recIndex) => (
                      <li key={recIndex} className="text-xs flex items-start gap-1">
                        <Sparkle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {segmentation.insights.length > 0 ? (
              <div className="space-y-2">
                {segmentation.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Target className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <Warning className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Not enough data to generate insights</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

