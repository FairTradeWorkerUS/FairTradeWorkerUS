import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Calculator,
  CurrencyDollar,
  TrendUp,
  MapPin,
  Calendar,
  Users,
  Briefcase,
  ChartLine,
  Target,
  Sparkle,
  Warning,
  CheckCircle,
  ArrowUp,
  ArrowDown
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface TerritoryROICalculatorProps {
  territoryId?: string;
  territoryName?: string;
}

interface ROIProjection {
  timeframe: string;
  investment: number;
  revenue: number;
  profit: number;
  roi: number;
  paybackPeriod: number;
}

interface TerritoryROI {
  current: {
    monthlyFee: number;
    oneTimeFee: number;
    totalInvestment: number;
  };
  projections: {
    conservative: ROIProjection;
    moderate: ROIProjection;
    optimistic: ROIProjection;
  };
  metrics: {
    totalJobs: number;
    averageJobValue: number;
    contractors: number;
    marketShare: number;
  };
  factors: {
    jobGrowth: number;
    contractorGrowth: number;
    revenuePerJob: number;
  };
  recommendations: string[];
}

export function TerritoryROICalculator({ 
  territoryId, 
  territoryName = 'Selected Territory'
}: TerritoryROICalculatorProps) {
  const [roi, setRoi] = useState<TerritoryROI | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'conservative' | 'moderate' | 'optimistic' | 'factors'>('overview');
  
  // Input fields for customization
  const [monthlyFee, setMonthlyFee] = useState(6.99);
  const [oneTimeFee, setOneTimeFee] = useState(69);
  const [projectedJobs, setProjectedJobs] = useState(50);
  const [avgJobValue, setAvgJobValue] = useState(3000);
  const [revenueShare, setRevenueShare] = useState(5); // Percentage

  useEffect(() => {
    loadROIData();
  }, [territoryId, monthlyFee, oneTimeFee, projectedJobs, avgJobValue, revenueShare]);

  const loadROIData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter jobs by territory (simplified - would use actual territory boundaries)
      let territoryJobs: Job[] = allJobs;
      
      // Calculate current metrics
      const completedJobs = territoryJobs.filter(j => j.status === 'completed');
      const totalJobs = territoryJobs.length;
      
      const averageJobValue = completedJobs.length > 0
        ? completedJobs.reduce((sum, job) => {
            const cost = job.estimatedCost || job.actualCost;
            if (!cost) return sum;
            const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
            return sum + (typeof value === 'number' ? value : 0);
          }, 0) / completedJobs.length
        : avgJobValue;

      // Calculate revenue projections
      const calculateProjection = (scenario: 'conservative' | 'moderate' | 'optimistic') => {
        let jobsMultiplier = 1;
        let valueMultiplier = 1;
        let growthRate = 0;
        
        switch (scenario) {
          case 'conservative':
            jobsMultiplier = 0.7;
            valueMultiplier = 0.9;
            growthRate = 5;
            break;
          case 'moderate':
            jobsMultiplier = 1.0;
            valueMultiplier = 1.0;
            growthRate = 10;
            break;
          case 'optimistic':
            jobsMultiplier = 1.5;
            valueMultiplier = 1.2;
            growthRate = 20;
            break;
        }

        const monthlyJobs = projectedJobs * jobsMultiplier;
        const jobValue = averageJobValue * valueMultiplier;
        const monthlyRevenue = monthlyJobs * (jobValue * revenueShare / 100);
        const annualRevenue = monthlyRevenue * 12;
        
        const totalInvestment = oneTimeFee + (monthlyFee * 12);
        const annualProfit = annualRevenue - (monthlyFee * 12);
        const roi = totalInvestment > 0 ? ((annualProfit / totalInvestment) * 100) : 0;
        const paybackPeriod = annualProfit > 0 ? (totalInvestment / annualProfit) * 12 : Infinity;

        return {
          timeframe: '1 Year',
          investment: totalInvestment,
          revenue: annualRevenue,
          profit: annualProfit,
          roi,
          paybackPeriod
        };
      };

      const conservative = calculateProjection('conservative');
      const moderate = calculateProjection('moderate');
      const optimistic = calculateProjection('optimistic');

      // Calculate factors
      const jobGrowth = 10; // Placeholder
      const contractorGrowth = 15; // Placeholder
      const revenuePerJob = averageJobValue * (revenueShare / 100);

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (moderate.roi > 200) {
        recommendations.push('Excellent ROI potential - strong investment opportunity');
      } else if (moderate.roi > 100) {
        recommendations.push('Good ROI potential - solid investment');
      } else if (moderate.roi > 50) {
        recommendations.push('Moderate ROI - consider market conditions');
      } else {
        recommendations.push('ROI below optimal - review pricing and market demand');
      }
      
      if (moderate.paybackPeriod < 6) {
        recommendations.push(`Fast payback period: ${moderate.paybackPeriod.toFixed(1)} months`);
      }
      
      if (projectedJobs > 100) {
        recommendations.push('High job volume projected - strong revenue potential');
      }

      setRoi({
        current: {
          monthlyFee,
          oneTimeFee,
          totalInvestment: oneTimeFee + (monthlyFee * 12)
        },
        projections: {
          conservative,
          moderate,
          optimistic
        },
        metrics: {
          totalJobs,
          averageJobValue,
          contractors: 0, // Placeholder
          marketShare: 0 // Placeholder
        },
        factors: {
          jobGrowth,
          contractorGrowth,
          revenuePerJob
        },
        recommendations
      });
    } catch (error) {
      console.error('Failed to load ROI data:', error);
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

  if (!roi) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Calculator className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No ROI data available</p>
        </CardContent>
      </Card>
    );
  }

  const renderProjection = (projection: ROIProjection, scenario: string, color: string) => {
    return (
      <div className={`p-4 rounded-lg bg-${color}-500/10 border border-${color}-500/20`}>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold">{scenario} Scenario</h4>
          <Badge className={`bg-${color}-500`}>{projection.timeframe}</Badge>
        </div>
        
        <div className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Total Investment</p>
            <p className="text-2xl font-bold">${Math.round(projection.investment).toLocaleString()}</p>
          </div>
          
          <div>
            <p className="text-xs text-muted-foreground mb-1">Projected Revenue</p>
            <p className="text-2xl font-bold text-green-500">
              ${Math.round(projection.revenue).toLocaleString()}
            </p>
          </div>
          
          <div>
            <p className="text-xs text-muted-foreground mb-1">Projected Profit</p>
            <p className="text-2xl font-bold text-blue-500">
              ${Math.round(projection.profit).toLocaleString()}
            </p>
          </div>
          
          <div className="pt-3 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">ROI</span>
              <span className={`text-2xl font-bold ${projection.roi > 100 ? 'text-green-500' : projection.roi > 50 ? 'text-blue-500' : 'text-yellow-500'}`}>
                {projection.roi > 0 ? '+' : ''}{projection.roi.toFixed(0)}%
              </span>
            </div>
            <Progress value={Math.min(100, projection.roi / 5)} className="h-2" />
          </div>
          
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground mb-1">Payback Period</p>
            <p className="text-lg font-semibold">
              {projection.paybackPeriod === Infinity ? 'N/A' : `${projection.paybackPeriod.toFixed(1)} months`}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" weight="duotone" />
          Territory ROI Calculator
          <Badge variant="secondary">{territoryName}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Input Parameters */}
        <div className="mb-6 p-4 rounded-lg bg-background/50 border border-border/50">
          <h4 className="text-sm font-semibold mb-3">Investment Parameters</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="oneTimeFee" className="text-xs">One-Time Fee</Label>
              <Input
                id="oneTimeFee"
                type="number"
                value={oneTimeFee}
                onChange={(e) => setOneTimeFee(parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label htmlFor="monthlyFee" className="text-xs">Monthly Fee</Label>
              <Input
                id="monthlyFee"
                type="number"
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label htmlFor="projectedJobs" className="text-xs">Jobs/Month</Label>
              <Input
                id="projectedJobs"
                type="number"
                value={projectedJobs}
                onChange={(e) => setProjectedJobs(parseInt(e.target.value) || 0)}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label htmlFor="avgJobValue" className="text-xs">Avg Job Value</Label>
              <Input
                id="avgJobValue"
                type="number"
                value={avgJobValue}
                onChange={(e) => setAvgJobValue(parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label htmlFor="revenueShare" className="text-xs">Revenue Share %</Label>
              <Input
                id="revenueShare"
                type="number"
                value={revenueShare}
                onChange={(e) => setRevenueShare(parseFloat(e.target.value) || 0)}
                className="h-8 text-sm"
              />
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="conservative">Conservative</TabsTrigger>
            <TabsTrigger value="moderate">Moderate</TabsTrigger>
            <TabsTrigger value="optimistic">Optimistic</TabsTrigger>
            <TabsTrigger value="factors">Factors</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {renderProjection(roi.projections.conservative, 'Conservative', 'red')}
              {renderProjection(roi.projections.moderate, 'Moderate', 'blue')}
              {renderProjection(roi.projections.optimistic, 'Optimistic', 'green')}
            </div>
            
            {roi.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {roi.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="conservative" className="mt-6">
            {renderProjection(roi.projections.conservative, 'Conservative', 'red')}
          </TabsContent>

          <TabsContent value="moderate" className="mt-6">
            {renderProjection(roi.projections.moderate, 'Moderate', 'blue')}
          </TabsContent>

          <TabsContent value="optimistic" className="mt-6">
            {renderProjection(roi.projections.optimistic, 'Optimistic', 'green')}
          </TabsContent>

          <TabsContent value="factors" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Job Growth Rate</p>
                <p className="text-2xl font-bold">{roi.factors.jobGrowth}%</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Contractor Growth</p>
                <p className="text-2xl font-bold">{roi.factors.contractorGrowth}%</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground mb-1">Revenue per Job</p>
                <p className="text-2xl font-bold">${Math.round(roi.factors.revenuePerJob).toLocaleString()}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

