/**
 * Escrow Payment Protection Component
 * 
 * Hold payment until job is done, protecting both sides.
 * 
 * Rules:
 * - For jobs over $500, offer escrow option
 * - Homeowner pays upfront, money is held (not released to contractor)
 * - When job completes and homeowner approves, funds release
 * - If dispute: funds held until resolved
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface EscrowProtectionProps {
  jobId: string;
  amount: number;
  isHomeowner: boolean;
  escrowStatus?: 'none' | 'held' | 'released' | 'disputed';
  onSelectEscrow?: () => Promise<void>;
  onReleasePayment?: () => Promise<void>;
}

export function EscrowProtection({
  jobId,
  amount,
  isHomeowner,
  escrowStatus = 'none',
  onSelectEscrow,
  onReleasePayment,
}: EscrowProtectionProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const featureEnabled = isEnabled('escrow_protection');
  const escrowThreshold = 500;

  if (!featureEnabled || amount < escrowThreshold) {
    return null;
  }

  const handleSelectEscrow = async () => {
    setIsProcessing(true);
    try {
      await onSelectEscrow?.();
      toast.success('Escrow protection enabled. Your payment is held safely.');
    } catch (error) {
      toast.error('Failed to enable escrow. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReleasePayment = async () => {
    setIsProcessing(true);
    try {
      await onReleasePayment?.();
      toast.success('Payment released to contractor.');
    } catch (error) {
      toast.error('Failed to release payment. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isHomeowner && escrowStatus === 'none') {
    return (
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Escrow Protection
              </h3>
              <p className="text-sm text-gray-600">
                Recommended for larger jobs. Your payment is held safely until you approve the completed work.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 mb-4 border border-blue-200">
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Payment held securely</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Contractor receives payment when you approve</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Auto-releases in 48 hours if no dispute</span>
              </div>
            </div>
          </div>

          <Button
            onClick={handleSelectEscrow}
            disabled={isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isProcessing ? 'Processing...' : 'Pay with Escrow Protection'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isHomeowner && escrowStatus === 'held') {
    return (
      <Card className="border-2 border-green-200 bg-green-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Payment Held in Escrow
              </h3>
              <p className="text-sm text-gray-600">
                Your payment is secure. Release it when you're satisfied with the work.
              </p>
            </div>
          </div>

          <Button
            onClick={handleReleasePayment}
            disabled={isProcessing}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            {isProcessing ? 'Processing...' : 'Release Payment'}
          </Button>

          <p className="text-xs text-gray-500 mt-3 text-center">
            Payment will auto-release in 48 hours if no action is taken
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!isHomeowner && escrowStatus === 'held') {
    return (
      <Card className="border-2 border-yellow-200 bg-yellow-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Payment Pending Approval
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                ${amount.toFixed(2)} is held in escrow. Payment will release when homeowner approves or in 48 hours.
              </p>
              <Badge variant="outline" className="bg-white">
                Escrow - $${amount.toFixed(2)} secured
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}

