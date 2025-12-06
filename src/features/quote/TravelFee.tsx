/**
 * Travel Fee
 * 
 * Let contractors charge for long drives.
 * Homeowner sees it as a line item before accepting the quote.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { MapPin, Clock, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

interface TravelFeeProps {
  jobId: string;
  contractorLocation: { lat: number; lng: number; address: string };
  jobLocation: { lat: number; lng: number; address: string };
  onTravelFeeSet: (fee: number | null) => Promise<void>;
}

const THIRTY_MINUTES_MS = 30 * 60 * 1000;
const SUGGESTED_RATE_PER_MINUTE = 1; // $1 per minute over 30

export function TravelFee({
  jobId,
  contractorLocation,
  jobLocation,
  onTravelFeeSet,
}: TravelFeeProps) {
  const [travelTime, setTravelTime] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [includeTravelFee, setIncludeTravelFee] = useState(false);
  const [travelFee, setTravelFee] = useState('');
  const [suggestedFee, setSuggestedFee] = useState(0);

  useEffect(() => {
    calculateTravelTime();
  }, []);

  useEffect(() => {
    if (travelTime !== null && travelTime > 30) {
      const minutesOver = travelTime - 30;
      const suggested = Math.round(minutesOver * SUGGESTED_RATE_PER_MINUTE);
      setSuggestedFee(suggested);
      if (!travelFee) {
        setTravelFee(suggested.toString());
      }
    }
  }, [travelTime]);

  const calculateTravelTime = async () => {
    setIsCalculating(true);
    try {
      // Use Google Maps Distance Matrix API (free tier available)
      // In production, call your backend API which calls Google Maps
      const response = await fetch('/api/routing/distance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: contractorLocation,
          destination: jobLocation,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTravelTime(data.durationMinutes || null);
        setDistance(data.distanceMiles || null);
      } else {
        // Fallback: estimate based on coordinates
        const estimatedMinutes = estimateTravelTime(
          contractorLocation,
          jobLocation
        );
        setTravelTime(estimatedMinutes);
      }
    } catch (error) {
      console.error('Failed to calculate travel time:', error);
      // Fallback estimation
      const estimatedMinutes = estimateTravelTime(
        contractorLocation,
        jobLocation
      );
      setTravelTime(estimatedMinutes);
    } finally {
      setIsCalculating(false);
    }
  };

  const estimateTravelTime = (
    origin: { lat: number; lng: number },
    dest: { lat: number; lng: number }
  ): number => {
    // Simple haversine distance estimate
    const R = 3959; // Earth radius in miles
    const dLat = (dest.lat - origin.lat) * Math.PI / 180;
    const dLon = (dest.lng - origin.lng) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(origin.lat * Math.PI / 180) *
        Math.cos(dest.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    // Estimate 30 mph average speed
    const minutes = Math.round((distance / 30) * 60);
    return minutes;
  };

  const handleSave = async () => {
    if (includeTravelFee) {
      const fee = parseFloat(travelFee);
      if (isNaN(fee) || fee <= 0) {
        toast.error('Please enter a valid travel fee amount');
        return;
      }
      await onTravelFeeSet(fee);
      await trackTravelFee('added', jobId, fee, travelTime || 0);
      toast.success('Travel fee added to quote');
    } else {
      await onTravelFeeSet(null);
      await trackTravelFee('skipped', jobId, 0, travelTime || 0);
    }
  };

  const shouldShowTravelFee = travelTime !== null && travelTime > 30;

  if (!shouldShowTravelFee && travelTime !== null) {
    return (
      <Card className="border border-gray-200">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4" />
            <span>Travel time: {travelTime} minutes (no fee needed)</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          <CardTitle className="text-lg">Travel Fee</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isCalculating ? (
          <p className="text-sm text-gray-600">Calculating travel time...</p>
        ) : travelTime !== null ? (
          <>
            <div className="bg-white rounded-lg p-4 border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Drive time:</span>
                </div>
                <span className="text-sm font-semibold">{travelTime} minutes</span>
              </div>
              {distance && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Distance:</span>
                  <span className="text-sm font-semibold">{distance.toFixed(1)} miles</span>
                </div>
              )}
            </div>

            {travelTime > 30 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="include-fee" className="text-sm font-medium">
                    Add travel fee?
                  </Label>
                  <Switch
                    id="include-fee"
                    checked={includeTravelFee}
                    onCheckedChange={setIncludeTravelFee}
                  />
                </div>

                {includeTravelFee && (
                  <div className="space-y-2">
                    <Label htmlFor="fee-amount">Travel fee amount</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <Input
                        id="fee-amount"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={suggestedFee.toString()}
                        value={travelFee}
                        onChange={(e) => setTravelFee(e.target.value)}
                        className="pl-7"
                      />
                    </div>
                    {suggestedFee > 0 && (
                      <p className="text-xs text-gray-500">
                        Suggested: ${suggestedFee} ($1 per minute over 30 minutes)
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={handleSave}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              size="lg"
            >
              {includeTravelFee ? 'Add Travel Fee' : 'Skip Travel Fee'}
            </Button>
          </>
        ) : (
          <p className="text-sm text-gray-600">Unable to calculate travel time</p>
        )}
      </CardContent>
    </Card>
  );
}

// Homeowner view - shows travel fee in quote
interface TravelFeeDisplayProps {
  travelFee: number;
  travelTime: number;
  distance?: number;
}

export function TravelFeeDisplay({
  travelFee,
  travelTime,
  distance,
}: TravelFeeDisplayProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium">Travel fee</span>
        </div>
        <span className="text-sm font-semibold">${travelFee.toFixed(2)}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-gray-600">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{travelTime} min drive</span>
        </div>
        {distance && (
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span>{distance.toFixed(1)} miles</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Analytics tracking
async function trackTravelFee(
  action: 'added' | 'skipped',
  jobId: string,
  fee: number,
  travelTime: number
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      fee,
      travelTime,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `travel-fee-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'travel-fee-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      added: 0,
      skipped: 0,
      totalFees: 0,
      averageFee: 0,
      quotesWithFeeAccepted: 0,
      quotesWithFeeDeclined: 0,
    };

    stats[action === 'added' ? 'added' : 'skipped']++;
    if (action === 'added') {
      stats.totalFees += fee;
      stats.averageFee = stats.totalFees / stats.added;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track travel fee analytics:', error);
  }
}

