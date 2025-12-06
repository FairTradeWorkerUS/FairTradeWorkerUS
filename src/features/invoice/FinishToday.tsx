/**
 * Finish Today Option
 * 
 * Let homeowners pay extra to get their job finished same-day.
 * Only shows if contractor has time and agrees to offer it.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';

interface FinishTodayProps {
  jobId: string;
  currentTotal: number;
  contractorId: string;
  contractorName: string;
  scheduledDate: Date;
  onAccept: (newTotal: number) => Promise<void>;
  onDecline: () => void;
}

const FINISH_TODAY_FEE = 29;

export function FinishToday({
  jobId,
  currentTotal,
  contractorId,
  contractorName,
  scheduledDate,
  onAccept,
  onDecline,
}: FinishTodayProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const newTotal = currentTotal + FINISH_TODAY_FEE;

  const handleAccept = async () => {
    setIsProcessing(true);
    try {
      await onAccept(newTotal);
      
      // Track analytics
      await trackFinishTodayOffer('accepted', jobId, contractorId);
      
      toast.success('Job will be finished today!');
    } catch (error) {
      toast.error('Failed to process request. Please try again.');
      console.error('Finish today error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDecline = async () => {
    await trackFinishTodayOffer('declined', jobId, contractorId);
    onDecline();
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          <CardTitle className="text-lg">Finish Today Option</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm text-gray-700">
            <strong>{contractorName}</strong> can finish your job today instead of coming back tomorrow.
          </p>
          <p className="text-sm font-medium text-gray-900">
            Pay ${FINISH_TODAY_FEE} extra to finish today
          </p>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Current total:</span>
            <span className="text-sm font-medium">${currentTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Finish today fee:</span>
            <span className="text-sm font-medium text-blue-600">+${FINISH_TODAY_FEE.toFixed(2)}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex justify-between items-center">
              <span className="text-base font-semibold">New total:</span>
              <span className="text-lg font-bold text-blue-600">${newTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleAccept}
            disabled={isProcessing}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Finish Today +${FINISH_TODAY_FEE}
          </Button>
          <Button
            onClick={handleDecline}
            disabled={isProcessing}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            <X className="w-4 h-4 mr-2" />
            No thanks, schedule return
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          You'll be charged the new total if you choose to finish today.
        </p>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackFinishTodayOffer(
  action: 'offered' | 'accepted' | 'declined',
  jobId: string,
  contractorId: string
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      contractorId,
      timestamp: new Date().toISOString(),
      fee: action === 'accepted' ? FINISH_TODAY_FEE : 0,
    };

    // Store in analytics
    const analyticsKey = `finish-today-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    // Also track in aggregate
    const aggregateKey = 'finish-today-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      offered: 0,
      accepted: 0,
      declined: 0,
      totalEarnings: 0,
    };

    stats[action === 'offered' ? 'offered' : action === 'accepted' ? 'accepted' : 'declined']++;
    if (action === 'accepted') {
      stats.totalEarnings += FINISH_TODAY_FEE;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track finish today analytics:', error);
  }
}

