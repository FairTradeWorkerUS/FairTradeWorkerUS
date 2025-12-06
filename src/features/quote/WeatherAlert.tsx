/**
 * Bad Weather Heads Up
 * 
 * Warn both sides if rain might mess up the job.
 * Give three options: move date, keep appointment, or add weather guarantee.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CloudRain, Calendar, Shield, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface WeatherAlertProps {
  jobId: string;
  scheduledDate: Date;
  jobLocation: { lat: number; lng: number; zipCode: string };
  onOptionSelected: (option: WeatherOption) => Promise<void>;
}

type WeatherOption = 'move_date' | 'keep_appointment' | 'weather_guarantee';

const WEATHER_GUARANTEE_FEE = 25;

interface WeatherForecast {
  date: string;
  rainProbability: number;
  condition: string;
  severity: 'low' | 'medium' | 'high';
}

export function WeatherAlert({
  jobId,
  scheduledDate,
  jobLocation,
  onOptionSelected,
}: WeatherAlertProps) {
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<WeatherOption | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    checkWeather();
  }, []);

  const checkWeather = async () => {
    setIsLoading(true);
    try {
      // Use OpenWeather API (free tier available)
      // In production, call your backend API which calls OpenWeather
      const dateStr = scheduledDate.toISOString().split('T')[0];
      
      const response = await fetch(
        `/api/weather/forecast?zip=${jobLocation.zipCode}&date=${dateStr}`
      );

      if (response.ok) {
        const data = await response.json();
        setForecast({
          date: dateStr,
          rainProbability: data.rainProbability || 0,
          condition: data.condition || 'clear',
          severity: data.severity || 'low',
        });
      } else {
        // Fallback: simulate weather check
        const simulatedRainProb = Math.random() * 100;
        setForecast({
          date: dateStr,
          rainProbability: simulatedRainProb,
          condition: simulatedRainProb > 50 ? 'rain' : 'clear',
          severity: simulatedRainProb > 70 ? 'high' : simulatedRainProb > 50 ? 'medium' : 'low',
        });
      }
    } catch (error) {
      console.error('Failed to check weather:', error);
      // Fallback
      setForecast({
        date: scheduledDate.toISOString().split('T')[0],
        rainProbability: 0,
        condition: 'clear',
        severity: 'low',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = async (option: WeatherOption) => {
    setSelectedOption(option);
    setIsProcessing(true);
    try {
      await onOptionSelected(option);
      await trackWeatherAlert(option, jobId, forecast?.rainProbability || 0);
      
      if (option === 'move_date') {
        toast.success('Job date can be rescheduled');
      } else if (option === 'keep_appointment') {
        toast.success('Appointment confirmed - weather may affect work');
      } else {
        toast.success(`Weather guarantee added for $${WEATHER_GUARANTEE_FEE}`);
      }
    } catch (error) {
      toast.error('Failed to process selection');
      console.error('Weather option error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const shouldShowAlert = forecast && forecast.rainProbability > 50;

  if (isLoading) {
    return (
      <Card className="border border-gray-200">
        <CardContent className="pt-6">
          <p className="text-sm text-gray-600">Checking weather forecast...</p>
        </CardContent>
      </Card>
    );
  }

  if (!shouldShowAlert) {
    return null; // Don't show if weather looks good
  }

  const dateStr = new Date(scheduledDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card className="border-2 border-yellow-200 bg-yellow-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CloudRain className="w-5 h-5 text-yellow-600" />
          <CardTitle className="text-lg">Weather Alert</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <p className="text-sm font-medium">
              Rain expected on {dateStr}
            </p>
          </div>
          <p className="text-sm text-gray-600">
            {Math.round(forecast!.rainProbability)}% chance of rain. This might affect the job.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-900">What would you like to do?</p>

          <Button
            onClick={() => handleOptionSelect('move_date')}
            disabled={isProcessing}
            variant="outline"
            className="w-full justify-start h-auto py-3 px-4"
          >
            <div className="flex items-start gap-3 w-full">
              <Calendar className="w-5 h-5 mt-0.5 text-blue-600" />
              <div className="flex-1 text-left">
                <div className="font-medium">Move to another day</div>
                <div className="text-xs text-gray-500 mt-1">
                  Free rescheduling. Pick a day with better weather.
                </div>
              </div>
            </div>
          </Button>

          <Button
            onClick={() => handleOptionSelect('keep_appointment')}
            disabled={isProcessing}
            variant="outline"
            className="w-full justify-start h-auto py-3 px-4"
          >
            <div className="flex items-start gap-3 w-full">
              <AlertTriangle className="w-5 h-5 mt-0.5 text-orange-600" />
              <div className="flex-1 text-left">
                <div className="font-medium">Keep the appointment</div>
                <div className="text-xs text-gray-500 mt-1">
                  Free, but work might get rained out and need to be rescheduled.
                </div>
              </div>
            </div>
          </Button>

          <Button
            onClick={() => handleOptionSelect('weather_guarantee')}
            disabled={isProcessing}
            variant="outline"
            className="w-full justify-start h-auto py-3 px-4 border-blue-300 bg-blue-50/50"
          >
            <div className="flex items-start gap-3 w-full">
              <Shield className="w-5 h-5 mt-0.5 text-blue-600" />
              <div className="flex-1 text-left">
                <div className="font-medium">Add weather guarantee +${WEATHER_GUARANTEE_FEE}</div>
                <div className="text-xs text-gray-500 mt-1">
                  If rained out, contractor still gets paid. You won't be charged for incomplete work.
                </div>
              </div>
            </div>
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          You must choose one option before proceeding.
        </p>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackWeatherAlert(
  option: WeatherOption,
  jobId: string,
  rainProbability: number
): Promise<void> {
  try {
    const data = {
      option,
      jobId,
      rainProbability,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `weather-alert-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'weather-alert-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      alertsShown: 0,
      moveDate: 0,
      keepAppointment: 0,
      weatherGuarantee: 0,
      averageRainProbability: 0,
      accuracy: {
        correct: 0,
        incorrect: 0,
      },
    };

    stats.alertsShown++;
    stats[option === 'move_date' ? 'moveDate' : option === 'keep_appointment' ? 'keepAppointment' : 'weatherGuarantee']++;
    stats.averageRainProbability = 
      (stats.averageRainProbability * (stats.alertsShown - 1) + rainProbability) / stats.alertsShown;

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track weather alert analytics:', error);
  }
}

