/**
 * Weather Protection Component
 * 
 * Let homeowners buy weather protection when forecast looks risky.
 * 
 * Rules:
 * - On quote/booking, fetch 72-hour forecast for job location
 * - If rain probability > 40%, show weather advisory
 * - Offer three options:
 *   - Reschedule to clear day (free)
 *   - Keep appointment, no protection (free, might get rained out)
 *   - Add weather protection +$25 (if rained out, contractor still gets paid, reschedule free)
 * - Homeowner picks one - we remember their choice
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CloudRain, Calendar, Shield, AlertTriangle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface WeatherForecast {
  date: string;
  rainProbability: number;
  condition: string;
  highTemp: number;
  lowTemp: number;
}

interface WeatherProtectionProps {
  jobId: string;
  jobDate: Date;
  jobLocation: {
    city: string;
    state: string;
    zipCode?: string;
  };
  isIndoor?: boolean;
  onSelect: (option: 'reschedule' | 'no_protection' | 'add_protection') => Promise<void>;
}

export function WeatherProtection({
  jobId,
  jobDate,
  jobLocation,
  isIndoor = false,
  onSelect,
}: WeatherProtectionProps) {
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const featureEnabled = isEnabled('weather_protection');
  const protectionPrice = 25.00;

  useEffect(() => {
    if (!featureEnabled || isIndoor) {
      setIsLoading(false);
      return;
    }

    const fetchForecast = async () => {
      try {
        const response = await fetch(
          `/api/weather/forecast?city=${encodeURIComponent(jobLocation.city)}&state=${encodeURIComponent(jobLocation.state)}&date=${jobDate.toISOString()}`
        );

        if (response.ok) {
          const data = await response.json();
          setForecast(data.forecast);
        }
      } catch (error) {
        console.error('Error fetching weather forecast:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchForecast();
  }, [jobId, jobDate, jobLocation, isIndoor, featureEnabled]);

  if (!featureEnabled || isIndoor || isLoading) {
    return null;
  }

  // Only show if rain probability > 40%
  if (!forecast || forecast.rainProbability <= 40) {
    return null;
  }

  const handleSelect = async (option: 'reschedule' | 'no_protection' | 'add_protection') => {
    setIsProcessing(true);
    try {
      const response = await fetch(`/api/jobs/${jobId}/weather-protection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ option }),
      });

      if (!response.ok) {
        throw new Error('Failed to save weather protection choice');
      }

      setSelected(option);
      await onSelect(option);

      if (option === 'add_protection') {
        toast.success('Weather protection added! You\'re covered if it rains.');
      } else if (option === 'reschedule') {
        toast.success('We\'ll help you reschedule to a clear day.');
      } else {
        toast.success('Appointment confirmed. We\'ll monitor the weather.');
      }
    } catch (error) {
      console.error('Error selecting weather option:', error);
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
    <Card className="border-2 border-yellow-200 bg-yellow-50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
            <CloudRain className="w-6 h-6 text-yellow-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-gray-900">
                Weather Advisory
              </h3>
              <Badge className="bg-yellow-200 text-yellow-800">
                {forecast.rainProbability}% chance of rain
              </Badge>
            </div>
            <p className="text-sm text-gray-600">
              Rain likely on {formatDate(jobDate)} ({forecast.condition})
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Option 1: Reschedule */}
          <Card
            className={`cursor-pointer transition-all ${
              selected === 'reschedule'
                ? 'border-2 border-blue-600 bg-blue-50'
                : 'border hover:border-blue-300'
            }`}
            onClick={() => !isProcessing && handleSelect('reschedule')}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <div className="font-semibold mb-1">Reschedule to Clear Day</div>
                  <p className="text-sm text-gray-600">
                    Move your appointment to a day with better weather. Free rescheduling.
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    What happens if it rains: We'll help you find a new date.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Option 2: No Protection */}
          <Card
            className={`cursor-pointer transition-all ${
              selected === 'no_protection'
                ? 'border-2 border-gray-600 bg-gray-50'
                : 'border hover:border-gray-300'
            }`}
            onClick={() => !isProcessing && handleSelect('no_protection')}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-gray-600 mt-0.5" />
                <div className="flex-1">
                  <div className="font-semibold mb-1">Keep Appointment, No Protection</div>
                  <p className="text-sm text-gray-600">
                    Proceed as scheduled. Free, but work might be delayed if it rains.
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    What happens if it rains: Work may be rescheduled, no additional charge.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Option 3: Add Protection */}
          <Card
            className={`cursor-pointer transition-all ${
              selected === 'add_protection'
                ? 'border-2 border-green-600 bg-green-50'
                : 'border hover:border-green-300'
            }`}
            onClick={() => !isProcessing && handleSelect('add_protection')}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-semibold">Add Weather Protection</div>
                    <Badge className="bg-green-600">+${protectionPrice.toFixed(2)}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    If rained out, contractor still gets paid and you reschedule free.
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    What happens if it rains: Contractor receives ${protectionPrice.toFixed(2)}, you reschedule at no extra cost.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {selected && (
          <div className="mt-4 bg-white rounded-lg p-3 border border-yellow-200">
            <p className="text-sm text-gray-700">
              {selected === 'add_protection' && (
                <>Weather protection added. You're covered if it rains on {formatDate(jobDate)}.</>
              )}
              {selected === 'reschedule' && (
                <>We'll contact you to reschedule to a clear day.</>
              )}
              {selected === 'no_protection' && (
                <>Appointment confirmed. We'll monitor the weather and update you if needed.</>
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

