/**
 * Smart Schedule Clustering Component
 * 
 * Help contractors book jobs near each other (less driving = more money).
 * 
 * Rules:
 * - Show contractor's booked jobs on map
 * - When new job request comes in, highlight how it fits
 * - Color code: Green (< 15 min from existing job), Yellow (15-30 min), Red (> 30 min)
 * - Suggest better time slots: "This job is 45 min away. Want to see times when you're already nearby?"
 * - Show weekly "dead drive time" stat
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, TrendingDown, Filter } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface JobLocation {
  id: string;
  address: string;
  lat: number;
  lng: number;
  scheduledTime?: Date;
  jobTitle: string;
}

interface ClusterSuggestion {
  jobId: string;
  distance: number; // in minutes
  nearestJobId: string;
  suggestedTimeSlots: Date[];
  weeklyDriveTimeSaved: number;
}

interface SmartClusterProps {
  contractorId: string;
  newJobRequest?: {
    id: string;
    address: string;
    lat: number;
    lng: number;
  };
  onTimeSlotSelect?: (jobId: string, timeSlot: Date) => void;
  onFilterToggle?: (enabled: boolean) => void;
}

export function SmartCluster({
  contractorId,
  newJobRequest,
  onTimeSlotSelect,
  onFilterToggle,
}: SmartClusterProps) {
  const [existingJobs, setExistingJobs] = useState<JobLocation[]>([]);
  const [suggestion, setSuggestion] = useState<ClusterSuggestion | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterEnabled, setFilterEnabled] = useState(false);
  const [weeklyDriveTime, setWeeklyDriveTime] = useState(0);

  const featureEnabled = isEnabled('smart_schedule_clustering');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch(`/api/scheduling/cluster?contractorId=${contractorId}`);
        if (response.ok) {
          const data = await response.json();
          setExistingJobs(data.jobs || []);
          setWeeklyDriveTime(data.weeklyDriveTime || 0);
          
          if (newJobRequest) {
            setSuggestion(data.suggestion);
          }
        }
      } catch (error) {
        console.error('Error fetching cluster data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [contractorId, newJobRequest, featureEnabled]);

  if (!featureEnabled) {
    return null;
  }

  const getDistanceColor = (minutes: number) => {
    if (minutes < 15) return 'bg-green-100 text-green-700 border-green-200';
    if (minutes < 30) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const getDistanceLabel = (minutes: number) => {
    if (minutes < 15) return 'Nearby';
    if (minutes < 30) return 'Moderate';
    return 'Far';
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Smart Schedule Clustering
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const newValue = !filterEnabled;
                setFilterEnabled(newValue);
                onFilterToggle?.(newValue);
              }}
            >
              <Filter className="w-4 h-4 mr-2" />
              {filterEnabled ? 'Show All Jobs' : 'Only Nearby Jobs'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Weekly Stats */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Weekly Drive Time</p>
                <p className="text-2xl font-bold">{weeklyDriveTime} min</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Potential Savings</p>
                <p className="text-lg font-semibold text-green-600 flex items-center gap-1">
                  <TrendingDown className="w-4 h-4" />
                  {Math.round(weeklyDriveTime * 0.3)} min
                </p>
              </div>
            </div>
          </div>

          {/* New Job Suggestion */}
          {suggestion && newJobRequest && (
            <Card className="border-2 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold mb-1">New Job Request</h4>
                    <p className="text-sm text-gray-600">{newJobRequest.address}</p>
                  </div>
                  <Badge className={getDistanceColor(suggestion.distance)}>
                    {suggestion.distance} min
                  </Badge>
                </div>

                <div className="mb-3">
                  <p className="text-sm text-gray-700">
                    This job is <strong>{suggestion.distance} minutes</strong> away from your nearest scheduled job.
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Status: <span className={getDistanceColor(suggestion.distance).split(' ')[0]}>
                      {getDistanceLabel(suggestion.distance)}
                    </span>
                  </p>
                </div>

                {suggestion.distance > 30 && suggestion.suggestedTimeSlots.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Suggested Time Slots (when you're already nearby):</p>
                    <div className="flex flex-wrap gap-2">
                      {suggestion.suggestedTimeSlots.slice(0, 3).map((slot, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          onClick={() => onTimeSlotSelect?.(newJobRequest.id, slot)}
                          className="text-xs"
                        >
                          <Clock className="w-3 h-3 mr-1" />
                          {slot.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Existing Jobs Map View */}
          {existingJobs.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 text-sm">Your Scheduled Jobs</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {existingJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded border"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium">{job.jobTitle}</p>
                      <p className="text-xs text-gray-500">{job.address}</p>
                      {job.scheduledTime && (
                        <p className="text-xs text-gray-400">
                          {job.scheduledTime.toLocaleString()}
                        </p>
                      )}
                    </div>
                    <MapPin className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {existingJobs.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No scheduled jobs yet</p>
              <p className="text-xs mt-1">Schedule jobs to see clustering suggestions</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

