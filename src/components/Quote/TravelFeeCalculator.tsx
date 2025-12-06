/**
 * Travel Fee Calculator Component
 * 
 * Help contractors charge fairly for long drives without awkward negotiation.
 * 
 * Rules:
 * - On quote creation, auto-calculate drive time using existing route optimization API
 * - If drive > 20 min one-way, suggest travel fee
 * - Default suggestion: $1.50/minute over 20 min threshold
 * - Contractor can adjust, remove, or accept suggestion
 * - Homeowner sees: "Travel fee: $45 (50 min drive)" as line item
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Clock, DollarSign, Check, X } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface TravelFeeCalculatorProps {
  jobAddress: string;
  contractorAddress: string;
  onFeeChange: (feeCents: number | null, driveTimeMinutes: number) => void;
}

export function TravelFeeCalculator({
  jobAddress,
  contractorAddress,
  onFeeChange,
}: TravelFeeCalculatorProps) {
  const [isCalculating, setIsCalculating] = useState(false);
  const [driveTimeMinutes, setDriveTimeMinutes] = useState<number | null>(null);
  const [suggestedFee, setSuggestedFee] = useState<number | null>(null);
  const [customFee, setCustomFee] = useState<string>('');
  const [feeStatus, setFeeStatus] = useState<'none' | 'suggested' | 'accepted' | 'custom' | 'skipped'>('none');

  const featureEnabled = isEnabled('travel_fee_calculator');

  useEffect(() => {
    if (!featureEnabled || !jobAddress || !contractorAddress) {
      return;
    }

    const calculateTravelTime = async () => {
      setIsCalculating(true);
      try {
        // Use TrueWay API for route calculation
        const response = await fetch('/api/route/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            origin: contractorAddress,
            destination: jobAddress,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const minutes = Math.round(data.duration / 60); // Convert seconds to minutes
          setDriveTimeMinutes(minutes);

          // If drive > 20 min, suggest fee
          if (minutes > 20) {
            const overThreshold = minutes - 20;
            const suggested = Math.round(overThreshold * 1.5 * 100); // $1.50/min in cents
            setSuggestedFee(suggested);
            setFeeStatus('suggested');
          } else {
            setFeeStatus('none');
          }
        }
      } catch (error) {
        console.error('Error calculating travel time:', error);
        toast.error('Could not calculate travel time');
      } finally {
        setIsCalculating(false);
      }
    };

    calculateTravelTime();
  }, [jobAddress, contractorAddress, featureEnabled]);

  if (!featureEnabled) {
    return null;
  }

  if (driveTimeMinutes === null && !isCalculating) {
    return null;
  }

  // Don't show if drive is under 20 minutes
  if (driveTimeMinutes !== null && driveTimeMinutes <= 20) {
    return null;
  }

  const handleAccept = () => {
    if (suggestedFee) {
      setFeeStatus('accepted');
      onFeeChange(suggestedFee, driveTimeMinutes!);
      toast.success('Travel fee added to quote');
    }
  };

  const handleCustomFee = () => {
    const fee = parseFloat(customFee);
    if (isNaN(fee) || fee < 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setFeeStatus('custom');
    onFeeChange(Math.round(fee * 100), driveTimeMinutes!);
    toast.success('Custom travel fee added');
  };

  const handleSkip = () => {
    setFeeStatus('skipped');
    onFeeChange(null, driveTimeMinutes!);
  };

  const displayFee = feeStatus === 'accepted' 
    ? suggestedFee! / 100 
    : feeStatus === 'custom' 
    ? parseFloat(customFee) 
    : suggestedFee ? suggestedFee / 100 : 0;

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <MapPin className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-1">Travel Fee</h4>
            {isCalculating ? (
              <p className="text-sm text-gray-600">Calculating drive time...</p>
            ) : driveTimeMinutes ? (
              <p className="text-sm text-gray-600">
                {driveTimeMinutes} min drive one-way
              </p>
            ) : null}
          </div>
        </div>

        {!isCalculating && driveTimeMinutes && driveTimeMinutes > 20 && (
          <>
            {feeStatus === 'none' || feeStatus === 'suggested' ? (
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-3 border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Suggested fee:</span>
                    <span className="font-semibold text-blue-600">
                      ${(suggestedFee! / 100).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    ${1.5.toFixed(2)}/min over 20 min threshold
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleAccept}
                    size="sm"
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    onClick={() => setFeeStatus('custom')}
                    size="sm"
                    variant="outline"
                    className="flex-1"
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={handleSkip}
                    size="sm"
                    variant="outline"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : feeStatus === 'custom' ? (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="custom-fee" className="text-sm">Custom Travel Fee</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <Input
                      id="custom-fee"
                      type="number"
                      min="0"
                      step="0.01"
                      value={customFee}
                      onChange={(e) => setCustomFee(e.target.value)}
                      placeholder="0.00"
                      className="flex-1"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCustomFee}
                    size="sm"
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Apply
                  </Button>
                  <Button
                    onClick={() => {
                      setFeeStatus('suggested');
                      setCustomFee('');
                    }}
                    size="sm"
                    variant="outline"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Travel fee:</span>
                  <span className="font-semibold text-green-700">
                    ${displayFee.toFixed(2)}
                  </span>
                </div>
                {feeStatus === 'accepted' && (
                  <p className="text-xs text-gray-500 mt-1">
                    Suggested fee accepted
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

