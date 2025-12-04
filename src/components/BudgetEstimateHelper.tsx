import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Calculator,
  CurrencyDollar,
  TrendUp,
  Info,
  Lightbulb,
  ChartBar,
  CheckCircle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface BudgetEstimateHelperProps {
  serviceCategory?: string;
  serviceType?: string;
  location?: {
    city: string;
    state: string;
  };
  onEstimateChange?: (estimate: BudgetEstimate) => void;
}

interface BudgetEstimate {
  min: number;
  max: number;
  average: number;
  confidence: number;
  factors: string[];
  breakdown?: {
    materials: number;
    labor: number;
    permits: number;
    overhead: number;
  };
}

export function BudgetEstimateHelper({
  serviceCategory,
  serviceType,
  location,
  onEstimateChange
}: BudgetEstimateHelperProps) {
  const [estimate, setEstimate] = useState<BudgetEstimate | null>(null);
  const [loading, setLoading] = useState(true);
  const [userInput, setUserInput] = useState({
    squareFootage: '',
    rooms: '',
    complexity: 'standard'
  });

  useEffect(() => {
    loadMarketData();
  }, [serviceCategory, serviceType, location]);

  const loadMarketData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter similar jobs
      let similarJobs = allJobs;
      if (serviceCategory) {
        similarJobs = allJobs.filter(job => {
          const jobService = (job as any).serviceSelection;
          return jobService?.categoryId === serviceCategory || job.categoryId === serviceCategory;
        });
      }

      if (location?.state) {
        similarJobs = similarJobs.filter(job => job.address.state === location.state);
      }

      // Calculate market averages
      const budgets = similarJobs
        .filter(j => j.estimatedCost)
        .map(j => {
          const cost = j.estimatedCost;
          if (!cost) return 0;
          const avgCost = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return typeof avgCost === 'number' ? avgCost : parseFloat(String(avgCost || '0'));
        })
        .filter(b => b > 0);

      if (budgets.length > 0) {
        const min = Math.min(...budgets);
        const max = Math.max(...budgets);
        const average = budgets.reduce((sum, b) => sum + b, 0) / budgets.length;
        const median = budgets.sort((a, b) => a - b)[Math.floor(budgets.length / 2)];

        const factors: string[] = [];
        if (location?.state) factors.push(`Market rates in ${location.state}`);
        if (serviceCategory) factors.push(`Service category pricing`);
        if (budgets.length > 10) factors.push(`Based on ${budgets.length} similar jobs`);
        else factors.push(`Limited market data (${budgets.length} jobs)`);

        const confidence = Math.min(95, 50 + (budgets.length * 5));

        const newEstimate: BudgetEstimate = {
          min: Math.round(min * 0.8),
          max: Math.round(max * 1.2),
          average: Math.round(average),
          confidence,
          factors,
          breakdown: {
            materials: Math.round(average * 0.4),
            labor: Math.round(average * 0.45),
            permits: Math.round(average * 0.05),
            overhead: Math.round(average * 0.10)
          }
        };

        setEstimate(newEstimate);
        onEstimateChange?.(newEstimate);
      } else {
        // Fallback estimates based on service type
        const fallbackEstimate = getFallbackEstimate(serviceCategory || serviceType || '');
        setEstimate(fallbackEstimate);
        onEstimateChange?.(fallbackEstimate);
      }
    } catch (error) {
      console.error('Failed to load market data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFallbackEstimate = (service: string): BudgetEstimate => {
    const estimates: Record<string, BudgetEstimate> = {
      'roofing': { min: 5000, max: 15000, average: 8500, confidence: 60, factors: ['Industry standard'], breakdown: { materials: 4000, labor: 3500, permits: 500, overhead: 500 } },
      'plumbing': { min: 500, max: 3000, average: 1500, confidence: 60, factors: ['Industry standard'], breakdown: { materials: 600, labor: 750, permits: 75, overhead: 75 } },
      'electrical': { min: 500, max: 4000, average: 2000, confidence: 60, factors: ['Industry standard'], breakdown: { materials: 800, labor: 1000, permits: 100, overhead: 100 } },
      'hvac': { min: 3000, max: 8000, average: 5000, confidence: 60, factors: ['Industry standard'], breakdown: { materials: 2500, labor: 2000, permits: 250, overhead: 250 } },
      'painting': { min: 1000, max: 5000, average: 2500, confidence: 60, factors: ['Industry standard'], breakdown: { materials: 1000, labor: 1250, permits: 125, overhead: 125 } },
    };

    const serviceLower = service.toLowerCase();
    for (const [key, value] of Object.entries(estimates)) {
      if (serviceLower.includes(key)) {
        return value;
      }
    }

    return { min: 1000, max: 5000, average: 3000, confidence: 50, factors: ['General estimate'], breakdown: { materials: 1200, labor: 1500, permits: 150, overhead: 150 } };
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

  if (!estimate) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Info className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Select a service to see budget estimates</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" weight="duotone" />
          Budget Estimate Helper
          <Badge variant="secondary" className="ml-2">
            {estimate.confidence}% confidence
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Estimated Range */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-primary">Estimated Budget Range</span>
            <TrendUp className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-3">
            <div>
              <p className="text-xs text-muted-foreground">From</p>
              <p className="text-2xl font-bold">
                ${estimate.min.toLocaleString()}
              </p>
            </div>
            <span className="text-muted-foreground">-</span>
            <div>
              <p className="text-xs text-muted-foreground">To</p>
              <p className="text-2xl font-bold">
                ${estimate.max.toLocaleString()}
              </p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-xs text-muted-foreground">Average</p>
              <p className="text-xl font-semibold">
                ${estimate.average.toLocaleString()}
              </p>
            </div>
          </div>
          <Progress value={estimate.confidence} className="h-2 mt-3" />
          <p className="text-xs text-muted-foreground mt-2">
            Confidence: {estimate.confidence}% based on market data
          </p>
        </div>

        {/* Cost Breakdown */}
        {estimate.breakdown && (
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <ChartBar className="w-4 h-4" />
              Cost Breakdown (Estimated)
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-background/50">
                <span className="text-sm text-muted-foreground">Materials</span>
                <span className="font-semibold">
                  ${estimate.breakdown.materials.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-background/50">
                <span className="text-sm text-muted-foreground">Labor</span>
                <span className="font-semibold">
                  ${estimate.breakdown.labor.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-background/50">
                <span className="text-sm text-muted-foreground">Permits & Fees</span>
                <span className="font-semibold">
                  ${estimate.breakdown.permits.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-background/50">
                <span className="text-sm text-muted-foreground">Overhead & Profit</span>
                <span className="font-semibold">
                  ${estimate.breakdown.overhead.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Factors */}
        <div>
          <h4 className="text-sm font-semibold mb-2">Estimate Based On</h4>
          <div className="space-y-1">
            {estimate.factors.map((factor, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="w-4 h-4 text-green-500" />
                {factor}
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">
                Budget Tip
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-500">
                These estimates are based on market data. Your actual costs may vary based on specific project details, materials chosen, and contractor rates. Always get multiple quotes.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

