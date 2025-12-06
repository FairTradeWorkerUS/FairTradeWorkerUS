/**
 * Smart Schedule Helper
 * 
 * Help contractors book jobs that are near each other.
 * Shows how new jobs fit with existing schedule.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export interface ScheduledJob {
  id: string;
  title: string;
  location: { lat: number; lng: number; address: string };
  scheduledTime: Date;
  duration: number; // minutes
}

interface SmartScheduleProps {
  newJob: {
    id: string;
    title: string;
    location: { lat: number; lng: number; address: string };
    estimatedDuration: number;
  };
  existingJobs: ScheduledJob[];
  onTimeSlotSelected: (timeSlot: Date) => Promise<void>;
}

interface JobProximity {
  job: ScheduledJob;
  distance: number; // miles
  driveTime: number; // minutes
  proximity: 'close' | 'medium' | 'far';
}

const CLOSE_THRESHOLD = 5; // miles
const MEDIUM_THRESHOLD = 15; // miles

export function SmartSchedule({
  newJob,
  existingJobs,
  onTimeSlotSelected,
}: SmartScheduleProps) {
  const [proximities, setProximities] = useState<JobProximity[]>([]);
  const [suggestedSlots, setSuggestedSlots] = useState<Date[]>([]);
  const [isCalculating, setIsCalculating] = useState(true);

  useEffect(() => {
    calculateProximities();
  }, []);

  const calculateProximities = async () => {
    setIsCalculating(true);
    try {
      const proximitiesList: JobProximity[] = [];

      for (const existingJob of existingJobs) {
        const distance = calculateDistance(newJob.location, existingJob.location);
        const driveTime = estimateDriveTime(distance);
        
        let proximity: 'close' | 'medium' | 'far';
        if (distance <= CLOSE_THRESHOLD) {
          proximity = 'close';
        } else if (distance <= MEDIUM_THRESHOLD) {
          proximity = 'medium';
        } else {
          proximity = 'far';
        }

        proximitiesList.push({
          job: existingJob,
          distance,
          driveTime,
          proximity,
        });
      }

      setProximities(proximitiesList.sort((a, b) => a.distance - b.distance));

      // Suggest best time slots
      const slots = suggestTimeSlots(existingJobs, newJob.estimatedDuration);
      setSuggestedSlots(slots);
    } catch (error) {
      console.error('Failed to calculate proximities:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const calculateDistance = (
    loc1: { lat: number; lng: number },
    loc2: { lat: number; lng: number }
  ): number => {
    const R = 3959; // Earth radius in miles
    const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
    const dLon = (loc2.lng - loc1.lng) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(loc1.lat * Math.PI / 180) *
        Math.cos(loc2.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const estimateDriveTime = (distance: number): number => {
    // Assume 30 mph average speed
    return Math.round((distance / 30) * 60);
  };

  const suggestTimeSlots = (existingJobs: ScheduledJob[], duration: number): Date[] => {
    const slots: Date[] = [];
    const today = new Date();
    today.setHours(8, 0, 0, 0); // Start at 8 AM

    // Find gaps between existing jobs
    for (let day = 0; day < 7; day++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() + day);

      // Check morning slot (8 AM - 12 PM)
      const morningSlot = new Date(checkDate);
      morningSlot.setHours(8, 0, 0, 0);
      if (isSlotAvailable(morningSlot, duration, existingJobs)) {
        slots.push(morningSlot);
      }

      // Check afternoon slot (1 PM - 5 PM)
      const afternoonSlot = new Date(checkDate);
      afternoonSlot.setHours(13, 0, 0, 0);
      if (isSlotAvailable(afternoonSlot, duration, existingJobs)) {
        slots.push(afternoonSlot);
      }
    }

    return slots.slice(0, 3); // Return top 3 suggestions
  };

  const isSlotAvailable = (
    slot: Date,
    duration: number,
    existingJobs: ScheduledJob[]
  ): boolean => {
    const slotEnd = new Date(slot.getTime() + duration * 60 * 1000);

    for (const job of existingJobs) {
      const jobStart = new Date(job.scheduledTime);
      const jobEnd = new Date(jobStart.getTime() + job.duration * 60 * 1000);

      // Check for overlap
      if (slot < jobEnd && slotEnd > jobStart) {
        return false;
      }
    }

    return true;
  };

  const getProximityColor = (proximity: string) => {
    switch (proximity) {
      case 'close': return 'bg-green-100 text-green-700 border-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'far': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getProximityIcon = (proximity: string) => {
    switch (proximity) {
      case 'close': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'far': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return null;
    }
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          <CardTitle className="text-lg">Smart Schedule Helper</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isCalculating ? (
          <p className="text-sm text-gray-600">Analyzing schedule...</p>
        ) : (
          <>
            <div>
              <p className="text-sm font-medium mb-2">New Job: {newJob.title}</p>
              <p className="text-xs text-gray-600">{newJob.location.address}</p>
            </div>

            {proximities.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Nearby Jobs:</p>
                {proximities.map((prox, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${getProximityColor(prox.proximity)}`}
                  >
                    <div className="flex items-center gap-2">
                      {getProximityIcon(prox.proximity)}
                      <div>
                        <p className="text-sm font-medium">{prox.job.title}</p>
                        <p className="text-xs opacity-75">
                          {prox.job.scheduledTime.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium">
                        {prox.distance.toFixed(1)} mi
                      </p>
                      <p className="text-xs opacity-75">
                        {prox.driveTime} min
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {suggestedSlots.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Best Time Slots:</p>
                {suggestedSlots.map((slot, index) => (
                  <Button
                    key={index}
                    onClick={() => onTimeSlotSelected(slot)}
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    {slot.toLocaleString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Button>
                ))}
              </div>
            )}

            {proximities.length === 0 && (
              <p className="text-sm text-gray-600">
                No other jobs scheduled. Any time slot works!
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackSmartSchedule(
  action: 'shown' | 'slot_selected',
  jobId: string,
  driveTimeSaved?: number
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      driveTimeSaved,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `smart-schedule-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'smart-schedule-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      shown: 0,
      slotsSelected: 0,
      totalDriveTimeSaved: 0,
      smartSlotsBooked: 0,
      randomSlotsBooked: 0,
    };

    stats[action === 'shown' ? 'shown' : 'slotsSelected']++;
    if (action === 'slot_selected' && driveTimeSaved) {
      stats.totalDriveTimeSaved += driveTimeSaved;
      stats.smartSlotsBooked++;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track smart schedule analytics:', error);
  }
}

