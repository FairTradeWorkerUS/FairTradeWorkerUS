// Earnings View - Comprehensive earnings dashboard for contractors
import { useState, useEffect } from 'react';
import { EarningsDashboard } from './EarningsDashboard';
import type { User, Earnings } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { CurrencyDollar } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface EarningsViewProps {
  user: User;
}

export function EarningsView({ user }: EarningsViewProps) {
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEarnings();
  }, [user]);

  const loadEarnings = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      // Load earnings data
      // In a real app, this would come from an API
      // For now, we'll create a mock earnings object
      const allJobs = await dataStore.getJobs();
      const myJobs = allJobs.filter(job => job.contractorId === user.id);
      
      const completedJobs = myJobs.filter(job => job.status === 'completed');
      const pendingJobs = myJobs.filter(job => job.status === 'in_progress' || job.status === 'assigned');
      
      const totalEarnings = completedJobs.reduce((sum, job) => {
        return sum + (job.actualCost || job.estimatedCost?.min || 0);
      }, 0);

      const pendingBalance = pendingJobs.reduce((sum, job) => {
        return sum + (job.actualCost || job.estimatedCost?.min || 0);
      }, 0);

      const earningsData: Earnings = {
        contractorId: user.id,
        totalEarnings,
        availableBalance: totalEarnings * 0.8, // Assume 80% available after some payouts
        pendingBalance,
        jobs: completedJobs.map(job => ({
          jobId: job.id,
          jobTitle: job.title,
          amount: job.actualCost || job.estimatedCost?.min || 0,
          platformFee: 0,
          netAmount: job.actualCost || job.estimatedCost?.min || 0,
          status: 'available',
          completedAt: job.completedAt || job.updatedAt,
        })),
        payouts: [],
      };

      setEarnings(earningsData);
    } catch (error) {
      console.error('Failed to load earnings:', error);
      toast.error('Failed to load earnings');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading earnings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Earnings</h1>
        <p className="text-muted-foreground mt-1">
          Track your earnings, payouts, and financial performance
        </p>
      </div>
      <EarningsDashboard 
        earnings={earnings} 
        user={user} 
        onUpdate={loadEarnings}
      />
    </div>
  );
}

