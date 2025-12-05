import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  CurrencyDollar,
  TrendingUp,
  TrendingDown,
  Target,
  Sparkle,
  ChartLine,
  Lightbulb,
  CheckCircle,
  Warning
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface JobPricingOptimizerProps {
  jobId: string;
  contractorId?: string;
}

interface PricingAnalysis {
  current: {
    budget?: number;
    budgetRange?: { min: number; max: number };
    marketAverage: number;
    marketMedian: number;
    marketRange: { min: number; max: number };
  };
  recommendations: {
    optimalRange: { min: number; max: number };
    confidence: number;
    reasoning: string;
    factors: string[];
  };
  competitive: {
    position: 'below' | 'at' | 'above';
    percentile: number;
    similarJobs: number;
  };
  insights: string[];
  suggestions: string[];
}

export function JobPricingOptimizer({
  jobId,
  contractorId
}: JobPricingOptimizerProps) {
  const [analysis, setAnalysis] = useState<PricingAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'analysis' | 'competitive' | 'recommendations'>('overview');

  useEffect(() => {
    loadPricingAnalysis();
  }, [jobId, contractorId]);

  const loadPricingAnalysis = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const job = allJobs.find(j => j.id === jobId);
      
      if (!job) {
        setAnalysis(null);
        return;
      }

      // Get current budget
      const cost = job.estimatedCost || job.actualCost;
      const currentBudget = cost
        ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost)
        : undefined;
      const currentRange = cost && typeof cost === 'object' ? cost : undefined;

      // Find similar jobs (same category, similar location)
      const similarJobs = allJobs.filter(j => {
        if (j.id === jobId) return false;
        if (j.status !== 'completed' && j.status !== 'in_progress') return false;
        
        const categoryMatch = j.serviceCategory === job.serviceCategory;
        const locationMatch = job.location?.state === j.location?.state;
        
        return categoryMatch && locationMatch;
      });

      // Calculate market statistics
      const jobValues = similarJobs
        .map(j => {
          const c = j.estimatedCost || j.actualCost;
          if (!c) return null;
          return typeof c === 'object' ? (c.min + c.max) / 2 : c;
        })
        .filter((v): v is number => v !== null && typeof v === 'number');

      const marketAverage = jobValues.length > 0
        ? jobValues.reduce((sum, v) => sum + v, 0) / jobValues.length
        : 0;

      const sortedValues = [...jobValues].sort((a, b) => a - b);
      const marketMedian = sortedValues.length > 0
        ? sortedValues[Math.floor(sortedValues.length / 2)]
        : 0;

      const marketMin = sortedValues.length > 0 ? sortedValues[0] : 0;
      const marketMax = sortedValues.length > 0 ? sortedValues[sortedValues.length - 1] : 0;

      // Calculate optimal range
      const optimalMin = marketAverage * 0.85;
      const optimalMax = marketAverage * 1.15;
      const confidence = similarJobs.length > 10 ? 90 : similarJobs.length > 5 ? 75 : 60;

      // Determine competitive position
      let position: 'below' | 'at' | 'above' = 'at';
      let percentile = 50;
      
      if (currentBudget) {
        const belowCount = jobValues.filter(v => v < currentBudget).length;
        percentile = jobValues.length > 0 ? (belowCount / jobValues.length) * 100 : 50;
        
        if (currentBudget < marketAverage * 0.9) {
          position = 'below';
        } else if (currentBudget > marketAverage * 1.1) {
          position = 'above';
        }
      }

      // Generate factors
      const factors: string[] = [];
      if (similarJobs.length > 10) {
        factors.push(`Based on ${similarJobs.length} similar completed jobs`);
      } else {
        factors.push(`Limited data: ${similarJobs.length} similar jobs`);
      }
      
      if (job.location?.city) {
        factors.push(`Location: ${job.location.city}, ${job.location.state}`);
      }
      
      if (job.serviceCategory) {
        factors.push(`Category: ${job.serviceCategory}`);
      }

      // Generate insights
      const insights: string[] = [];
      
      if (currentBudget) {
        if (position === 'below') {
          insights.push(`Budget is ${Math.round(((marketAverage - currentBudget) / marketAverage) * 100)}% below market average`);
          insights.push('May attract lower quality bids or contractors may decline');
        } else if (position === 'above') {
          insights.push(`Budget is ${Math.round(((currentBudget - marketAverage) / marketAverage) * 100)}% above market average`);
          insights.push('Attractive to contractors but may be overpriced');
        } else {
          insights.push('Budget aligns well with market average');
        }
      } else {
        insights.push('No budget set - setting one will improve bid quality');
      }

      if (similarJobs.length < 5) {
        insights.push('Limited comparable data - consider expanding search criteria');
      }

      // Generate suggestions
      const suggestions: string[] = [];
      
      if (!currentBudget) {
        suggestions.push('Set a budget range to attract more qualified contractors');
        suggestions.push(`Recommended range: $${Math.round(optimalMin).toLocaleString()} - $${Math.round(optimalMax).toLocaleString()}`);
      } else if (position === 'below') {
        suggestions.push('Consider increasing budget to attract higher quality contractors');
        suggestions.push(`Target range: $${Math.round(optimalMin).toLocaleString()} - $${Math.round(optimalMax).toLocaleString()}`);
      } else if (position === 'above') {
        suggestions.push('Budget may be higher than necessary - verify scope requirements');
        suggestions.push('Consider if premium pricing is justified by job complexity');
      } else {
        suggestions.push('Budget is well-positioned - maintain current range');
      }

      if (similarJobs.length > 0) {
        suggestions.push(`Review ${similarJobs.length} similar jobs for pricing reference`);
      }

      setAnalysis({
        current: {
          budget: currentBudget,
          budgetRange: currentRange,
          marketAverage,
          marketMedian,
          marketRange: { min: marketMin, max: marketMax }
        },
        recommendations: {
          optimalRange: { min: optimalMin, max: optimalMax },
          confidence,
          reasoning: `Based on ${similarJobs.length} similar jobs in the market`,
          factors
        },
        competitive: {
          position,
          percentile,
          similarJobs: similarJobs.length
        },
        insights,
        suggestions
      });
    } catch (error) {
      console.error('Failed to load pricing analysis:', error);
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
          <CurrencyDollar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No pricing data available</p>
        </CardContent>
      </Card>
    );
  }

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'below': return 'text-red-600 bg-red-500/10 border-red-500/20';
      case 'above': return 'text-orange-600 bg-orange-500/10 border-orange-500/20';
      default: return 'text-green-600 bg-green-500/10 border-green-500/20';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Pricing Optimizer
          <Badge variant={analysis.competitive.position === 'at' ? 'default' : 'secondary'}>
            {analysis.competitive.percentile.toFixed(0)}th percentile
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Current vs Market */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <h4 className="text-sm font-semibold mb-3">Current vs Market</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Current Budget</p>
              {analysis.current.budget ? (
                <p className="text-3xl font-bold">
                  ${Math.round(analysis.current.budget).toLocaleString()}
                </p>
              ) : (
                <p className="text-lg text-muted-foreground">Not set</p>
              )}
              {analysis.current.budgetRange && (
                <p className="text-xs text-muted-foreground mt-1">
                  Range: ${Math.round(analysis.current.budgetRange.min).toLocaleString()} - ${Math.round(analysis.current.budgetRange.max).toLocaleString()}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Market Average</p>
              <p className="text-3xl font-bold text-green-600">
                ${Math.round(analysis.current.marketAverage).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Median: ${Math.round(analysis.current.marketMedian).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="competitive">Competitive</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Recommended Range */}
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <h4 className="text-sm font-semibold mb-3">Recommended Price Range</h4>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Optimal Range</p>
                  <p className="text-2xl font-bold">
                    ${Math.round(analysis.recommendations.optimalRange.min).toLocaleString()} - ${Math.round(analysis.recommendations.optimalRange.max).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={analysis.recommendations.confidence} className="flex-1 h-2" />
                  <span className="text-xs text-muted-foreground">
                    {Math.round(analysis.recommendations.confidence)}% confidence
                  </span>
                </div>
              </div>
            </div>

            {/* Competitive Position */}
            <div className={`p-4 rounded-lg border-2 ${getPositionColor(analysis.competitive.position)}`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Competitive Position</h4>
                <Badge variant={analysis.competitive.position === 'at' ? 'default' : 'secondary'}>
                  {analysis.competitive.position === 'below' ? 'Below Market' : analysis.competitive.position === 'above' ? 'Above Market' : 'At Market'}
                </Badge>
              </div>
              <p className="text-sm mb-2">
                Your budget is in the {analysis.competitive.percentile.toFixed(0)}th percentile
              </p>
              <p className="text-xs text-muted-foreground">
                Based on {analysis.competitive.similarJobs} similar jobs
              </p>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4 mt-6">
            {/* Market Statistics */}
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <h4 className="text-sm font-semibold mb-3">Market Statistics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Average</p>
                  <p className="text-xl font-bold">${Math.round(analysis.current.marketAverage).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Median</p>
                  <p className="text-xl font-bold">${Math.round(analysis.current.marketMedian).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Range Min</p>
                  <p className="text-xl font-bold">${Math.round(analysis.current.marketRange.min).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Range Max</p>
                  <p className="text-xl font-bold">${Math.round(analysis.current.marketRange.max).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Factors */}
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <h4 className="text-sm font-semibold mb-3">Analysis Factors</h4>
              <ul className="space-y-1">
                {analysis.recommendations.factors.map((factor, index) => (
                  <li key={index} className="text-sm flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    {factor}
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="competitive" className="space-y-4 mt-6">
            <div className={`p-4 rounded-lg border-2 ${getPositionColor(analysis.competitive.position)}`}>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Market Position</h4>
                <Badge variant={analysis.competitive.position === 'at' ? 'default' : 'secondary'}>
                  {analysis.competitive.percentile.toFixed(0)}th percentile
                </Badge>
              </div>
              
              <div className="mb-3">
                <Progress value={analysis.competitive.percentile} className="h-4" />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Position</p>
                  <p className="font-semibold capitalize">{analysis.competitive.position} market</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Percentile</p>
                  <p className="font-semibold">{analysis.competitive.percentile.toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Similar Jobs</p>
                  <p className="font-semibold">{analysis.competitive.similarJobs}</p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4 mt-6">
            {/* Insights */}
            {analysis.insights.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Insights</h4>
                <ul className="space-y-1">
                  {analysis.insights.map((insight, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {analysis.suggestions.length > 0 && (
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {analysis.suggestions.map((suggestion, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      {suggestion}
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

