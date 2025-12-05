import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Shield,
  Warning,
  CheckCircle,
  XCircle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface PaymentFraudDetectionProps {
  timeRange?: '7d' | '30d' | '90d';
}

export function PaymentFraudDetection({
  timeRange = '30d'
}: PaymentFraudDetectionProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, [timeRange]);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const now = new Date();
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      
      const periodJobs = allJobs.filter(j => {
        const date = new Date(j.createdAt);
        const diffDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays <= days;
      });

      // Simulate fraud detection metrics
      const totalTransactions = periodJobs.length;
      const flaggedTransactions = Math.floor(totalTransactions * 0.02); // 2% flagged
      const confirmedFraud = Math.floor(flaggedTransactions * 0.1); // 10% of flagged

      setMetrics({
        totalTransactions,
        flaggedTransactions,
        confirmedFraud,
        riskScore: 15 // Low risk
      });
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !metrics) {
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
          <Shield className="w-5 h-5 text-primary" weight="duotone" />
          Payment Fraud Detection
          <Badge variant={metrics.riskScore < 20 ? 'default' : 'destructive'}>
            Risk: {metrics.riskScore}%
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Total Transactions</p>
            <p className="text-2xl font-bold">{metrics.totalTransactions}</p>
          </div>
          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <p className="text-xs text-muted-foreground mb-1">Flagged</p>
            <p className="text-2xl font-bold">{metrics.flaggedTransactions}</p>
          </div>
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-xs text-muted-foreground mb-1">Confirmed Fraud</p>
            <p className="text-2xl font-bold">{metrics.confirmedFraud}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

