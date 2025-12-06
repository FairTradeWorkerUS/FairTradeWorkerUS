/**
 * Instant Payout Toggle Component
 * 
 * Let contractors get paid in 30 minutes instead of 2-3 days (for a fee).
 * 
 * Rules:
 * - After job is marked complete and homeowner pays
 * - Show contractor: "Get paid now ($4) or wait 2-3 days (free)"
 * - Contractor chooses - homeowner price stays the same
 * - If instant: use Stripe Instant Payouts, contractor gets money in 30 min
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Zap, DollarSign, CheckCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface InstantPayoutToggleProps {
  paymentId: string;
  amount: number;
  standardPayoutDate: Date;
  onSelect: (instant: boolean) => Promise<void>;
}

export function InstantPayoutToggle({
  paymentId,
  amount,
  standardPayoutDate,
  onSelect,
}: InstantPayoutToggleProps) {
  const [selected, setSelected] = useState<'instant' | 'standard' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [instantAvailable, setInstantAvailable] = useState(false);

  const featureEnabled = isEnabled('instant_payout');
  const instantFee = 4.00; // $4 flat fee

  useEffect(() => {
    if (!featureEnabled) return;

    const checkAvailability = async () => {
      try {
        const response = await fetch(`/api/payments/${paymentId}/instant-payout/check`);
        if (response.ok) {
          const data = await response.json();
          setInstantAvailable(data.available);
        }
      } catch (error) {
        console.error('Error checking instant payout availability:', error);
      }
    };

    checkAvailability();
  }, [paymentId, featureEnabled]);

  if (!featureEnabled || !instantAvailable) {
    return null;
  }

  const handleSelect = async (instant: boolean) => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/payments/${paymentId}/instant-payout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instant }),
      });

      if (!response.ok) {
        throw new Error('Failed to process payout selection');
      }

      setSelected(instant ? 'instant' : 'standard');
      await onSelect(instant);
      
      if (instant) {
        toast.success('Instant payout selected! You\'ll receive payment in ~30 minutes.');
      } else {
        toast.success(`Standard payout selected. You'll receive payment on ${standardPayoutDate.toLocaleDateString()}.`);
      }
    } catch (error) {
      console.error('Error selecting payout:', error);
      toast.error('Failed to process. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Zap className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Get Paid Faster
            </h3>
            <p className="text-sm text-gray-600">
              Choose how quickly you want to receive your payment
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Instant Option */}
          <Card
            className={`cursor-pointer transition-all ${
              selected === 'instant'
                ? 'border-2 border-blue-600 bg-blue-50'
                : 'border hover:border-blue-300'
            }`}
            onClick={() => !isProcessing && handleSelect(true)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold">Instant Payout</span>
                </div>
                {selected === 'instant' && (
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-4 h-4" />
                  <span>~30 minutes</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <DollarSign className="w-4 h-4" />
                  <span>Fee: ${instantFee.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t">
                  <div className="text-xs text-gray-600">
                    You receive: ${(amount - instantFee).toFixed(2)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Standard Option */}
          <Card
            className={`cursor-pointer transition-all ${
              selected === 'standard'
                ? 'border-2 border-gray-600 bg-gray-50'
                : 'border hover:border-gray-300'
            }`}
            onClick={() => !isProcessing && handleSelect(false)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-600" />
                  <span className="font-semibold">Standard Payout</span>
                </div>
                {selected === 'standard' && (
                  <CheckCircle className="w-5 h-5 text-gray-600" />
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-4 h-4" />
                  <span>{formatDate(standardPayoutDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <DollarSign className="w-4 h-4" />
                  <span>Fee: Free</span>
                </div>
                <div className="pt-2 border-t">
                  <div className="text-xs text-gray-600">
                    You receive: ${amount.toFixed(2)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {selected && (
          <div className="bg-white rounded-lg p-3 border border-blue-200">
            <p className="text-sm text-gray-700">
              {selected === 'instant' ? (
                <>
                  <strong>Instant payout selected.</strong> Your payment will be processed within 30 minutes.
                  A ${instantFee.toFixed(2)} fee will be deducted.
                </>
              ) : (
                <>
                  <strong>Standard payout selected.</strong> Your payment will be processed on{' '}
                  {formatDate(standardPayoutDate)}. No fees.
                </>
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

