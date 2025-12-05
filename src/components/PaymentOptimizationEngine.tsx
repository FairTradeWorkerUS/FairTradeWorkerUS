import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  CurrencyDollar,
  Sparkles,
  TrendingUp,
  Lightbulb,
  CheckCircle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface PaymentOptimizationEngineProps {
  userId?: string;
}

export function PaymentOptimizationEngine({
  userId
}: PaymentOptimizationEngineProps) {
  const [optimization, setOptimization] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOptimization();
  }, [userId]);

  const loadOptimization = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      const userJobs = userId
        ? allJobs.filter(j => j.contractorId === userId || j.homeownerId === userId)
        : allJobs;

      const completedJobs = userJobs.filter(j => j.status === 'completed');
      
      const totalRevenue = completedJobs.reduce((sum, job) => {
        const cost = job.estimatedCost || job.actualCost;
        if (!cost) return sum;
        const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
        return sum + (typeof value === 'number' ? value : 0);
      }, 0);

      // Estimate payment processing fees
      const currentFees = totalRevenue * 0.029; // 2.9% standard
      const optimizedFees = totalRevenue * 0.025; // 2.5% optimized
      const savings = currentFees - optimizedFees;

      setOptimization({
        currentFees,
        optimizedFees,
        savings,
        recommendations: [
          'Negotiate lower processing rates with payment provider',
          'Use ACH transfers for large payments to reduce fees',
          'Batch payments to minimize transaction costs'
        ]
      });
    } catch (error) {
      console.error('Failed to load optimization:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !optimization) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Payment Optimization Engine
          <Badge variant="secondary">${Math.round(optimization.savings).toLocaleString()} savings</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Current Fees</p>
            <p className="text-2xl font-bold">${Math.round(optimization.currentFees).toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-xs text-muted-foreground mb-1">Optimized Fees</p>
            <p className="text-2xl font-bold text-green-600">${Math.round(optimization.optimizedFees).toLocaleString()}</p>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
          <ul className="space-y-1">
            {optimization.recommendations.map((rec: string, index: number) => (
              <li key={index} className="text-sm flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

