/**
 * Finish Today Option Component
 * 
 * Let homeowners pay extra to finish their job same-day instead of scheduling a return visit.
 * 
 * Rules:
 * - Check contractor's calendar (use existing scheduling data)
 * - If contractor has 2+ hours free after estimated job end time, show the option
 * - Contractor must opt-in per job (don't auto-offer)
 * - Homeowner sees: "Finish today for +$29 instead of scheduling a return visit"
 * - If accepted: add $29 line item to existing invoice, trigger instant payout to contractor
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, Calendar } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface FinishTodayOptionProps {
  jobId: string;
  contractorId: string;
  estimatedEndTime: Date;
  currentTotal: number;
  onAccept: (newTotal: number) => Promise<void>;
  onScheduleReturn: () => void;
}

interface CalendarAvailability {
  hasAvailability: boolean;
  freeHoursAfter: number;
}

export function FinishTodayOption({
  jobId,
  contractorId,
  estimatedEndTime,
  currentTotal,
  onAccept,
  onScheduleReturn,
}: FinishTodayOptionProps) {
  const [isChecking, setIsChecking] = useState(true);
  const [availability, setAvailability] = useState<CalendarAvailability | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Check feature flag
  const featureEnabled = isEnabled('finish_today_option');

  useEffect(() => {
    if (!featureEnabled) {
      setIsChecking(false);
      return;
    }

    // Check contractor's calendar availability
    const checkAvailability = async () => {
      try {
        const response = await fetch(`/api/jobs/${jobId}/finish-today/check`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contractorId,
            estimatedEndTime: estimatedEndTime.toISOString(),
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setAvailability(data);
        }
      } catch (error) {
        console.error('Error checking availability:', error);
      } finally {
        setIsChecking(false);
      }
    };

    checkAvailability();
  }, [jobId, contractorId, estimatedEndTime, featureEnabled]);

  // Don't show if feature is disabled or contractor hasn't opted in
  if (!featureEnabled || isChecking) {
    return null;
  }

  // Only show if contractor has 2+ hours free after estimated end time
  if (!availability?.hasAvailability || availability.freeHoursAfter < 2) {
    return null;
  }

  const finishTodayPrice = 29;
  const newTotal = currentTotal + finishTodayPrice;

  const handleFinishToday = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/jobs/${jobId}/finish-today/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractorId,
          additionalAmount: finishTodayPrice,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to process finish today option');
      }

      await onAccept(newTotal);
      toast.success('Finish today option added! Your contractor will complete the job today.');
    } catch (error) {
      console.error('Error accepting finish today:', error);
      toast.error('Failed to process. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="border-2 border-green-200 bg-green-50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Finish Today Option
            </h3>
            <p className="text-sm text-gray-600">
              Complete your job today instead of scheduling a return visit
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 mb-4 border border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Current total:</span>
            <span className="font-semibold">${currentTotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Finish today fee:</span>
            <span className="font-semibold text-green-600">+${finishTodayPrice.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <span className="text-base font-semibold text-gray-900">New total:</span>
            <span className="text-xl font-bold text-green-600">${newTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleFinishToday}
            disabled={isProcessing}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white h-12 text-base font-semibold"
          >
            {isProcessing ? (
              <>Processing...</>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Finish Today +${finishTodayPrice}
              </>
            )}
          </Button>
          <Button
            onClick={onScheduleReturn}
            variant="outline"
            className="flex-1 h-12 text-base font-semibold border-2"
          >
            <Calendar className="w-5 h-5 mr-2" />
            Schedule Return Visit
          </Button>
        </div>

        <p className="text-xs text-gray-500 mt-3 text-center">
          Your contractor has {availability.freeHoursAfter} hours available after this job
        </p>
      </CardContent>
    </Card>
  );
}

