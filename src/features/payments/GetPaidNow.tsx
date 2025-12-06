/**
 * Get Paid Now (For Contractors)
 * 
 * Let contractors get their money faster if they want to pay for it.
 * This is the CONTRACTOR's choice, not the homeowner's.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Zap, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

interface GetPaidNowProps {
  jobId: string;
  contractorId: string;
  amount: number;
  normalPayoutDays: number; // Usually 2-3 days
  onSelect: (option: 'fast' | 'normal') => Promise<void>;
}

const FAST_PAY_FEE = 4;
const FAST_PAY_MINUTES = 30;

export function GetPaidNow({
  jobId,
  contractorId,
  amount,
  normalPayoutDays,
  onSelect,
}: GetPaidNowProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedOption, setSelectedOption] = useState<'fast' | 'normal' | null>(null);

  const calculatePayoutDate = (days: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
  };

  const fastPayoutDate = new Date(Date.now() + FAST_PAY_MINUTES * 60 * 1000);
  const normalPayoutDate = calculatePayoutDate(normalPayoutDays);

  const handleSelect = async (option: 'fast' | 'normal') => {
    setSelectedOption(option);
    setIsProcessing(true);
    try {
      await onSelect(option);
      
      if (option === 'fast') {
        await trackGetPaidNow('fast', jobId, contractorId, FAST_PAY_FEE);
        toast.success(`You'll be paid in ${FAST_PAY_MINUTES} minutes!`);
      } else {
        await trackGetPaidNow('normal', jobId, contractorId, 0);
        toast.success(`You'll be paid in ${normalPayoutDays} days`);
      }
    } catch (error) {
      toast.error('Failed to process payment option');
      console.error('Get paid now error:', error);
      setSelectedOption(null);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="border-2 border-green-200 bg-green-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          <CardTitle className="text-lg">Get Paid</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-gray-600">Job payment:</span>
            <span className="text-lg font-bold">${amount.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => handleSelect('fast')}
            disabled={isProcessing}
            className="w-full justify-start h-auto py-4 px-4 bg-green-600 hover:bg-green-700 text-white"
          >
            <div className="flex items-start gap-3 w-full">
              <Zap className="w-5 h-5 mt-0.5" />
              <div className="flex-1 text-left">
                <div className="font-medium">Get paid now (${FAST_PAY_FEE} fee)</div>
                <div className="text-xs opacity-90 mt-1">
                  Money in your account in {FAST_PAY_MINUTES} minutes
                </div>
                <div className="text-xs opacity-75 mt-1">
                  {fastPayoutDate.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>
          </Button>

          <Button
            onClick={() => handleSelect('normal')}
            disabled={isProcessing}
            variant="outline"
            className="w-full justify-start h-auto py-4 px-4"
          >
            <div className="flex items-start gap-3 w-full">
              <Clock className="w-5 h-5 mt-0.5 text-gray-600" />
              <div className="flex-1 text-left">
                <div className="font-medium">Wait {normalPayoutDays} days (free)</div>
                <div className="text-xs text-gray-500 mt-1">
                  Standard processing, no fees
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {normalPayoutDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </div>
          </Button>
        </div>

        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <p className="text-xs text-blue-800">
            <strong>Note:</strong> The homeowner pays the same amount either way. 
            This fee only affects when you receive your payment.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackGetPaidNow(
  option: 'fast' | 'normal',
  jobId: string,
  contractorId: string,
  fee: number
): Promise<void> {
  try {
    const data = {
      option,
      jobId,
      contractorId,
      fee,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `get-paid-now-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'get-paid-now-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      fast: 0,
      normal: 0,
      totalFees: 0,
      averageFee: 0,
    };

    stats[option]++;
    if (option === 'fast') {
      stats.totalFees += fee;
      stats.averageFee = stats.totalFees / stats.fast;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track get paid now analytics:', error);
  }
}

