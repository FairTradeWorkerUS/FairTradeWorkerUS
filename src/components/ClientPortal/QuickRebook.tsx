/**
 * Simple Rebooking Component
 * 
 * Let homeowners rebook the same contractor in 2 taps.
 * 
 * Rules:
 * - After job completes, save the job details
 * - Show in homeowner's dashboard: "Past Jobs"
 * - Each past job has: "Book Again" button
 * - Click → Pre-filled job request with same contractor, same service type
 * - Homeowner just picks date → done
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, Star, ArrowRight } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

export interface PastJob {
  id: string;
  title: string;
  completedDate: Date;
  contractorName: string;
  contractorId: string;
  rating?: number;
  serviceType: string;
  suggestedRebookDate?: Date;
}

interface QuickRebookProps {
  pastJobs: PastJob[];
  onRebook: (jobId: string, selectedDate: Date) => Promise<void>;
}

export function QuickRebook({ pastJobs, onRebook }: QuickRebookProps) {
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const featureEnabled = isEnabled('quick_rebooking');

  if (!featureEnabled) {
    return null;
  }

  const handleRebook = async (job: PastJob) => {
    setSelectedJob(job.id);
    // In a real implementation, this would open a calendar picker
    // For now, we'll use a default date (next week)
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    setSelectedDate(defaultDate);
  };

  const confirmRebook = async () => {
    if (!selectedJob || !selectedDate) return;

    setIsProcessing(true);
    try {
      await onRebook(selectedJob, selectedDate);
      toast.success('Job rebooked successfully!');
      setSelectedJob(null);
      setSelectedDate(null);
    } catch (error) {
      console.error('Error rebooking:', error);
      toast.error('Failed to rebook. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  if (pastJobs.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No past jobs yet</p>
          <p className="text-xs mt-1">Completed jobs will appear here for easy rebooking</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Past Jobs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {pastJobs.map((job) => (
          <Card
            key={job.id}
            className={`border ${
              selectedJob === job.id ? 'border-blue-500 bg-blue-50' : ''
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">{job.title}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDate(job.completedDate)}
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {job.contractorName}
                    </div>
                    {job.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        {job.rating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
                <Badge variant="outline">{job.serviceType}</Badge>
              </div>

              {selectedJob === job.id ? (
                <div className="space-y-3 pt-3 border-t">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Select Date
                    </label>
                    <input
                      type="date"
                      value={selectedDate?.toISOString().split('T')[0] || ''}
                      onChange={(e) => setSelectedDate(new Date(e.target.value))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={confirmRebook}
                      disabled={isProcessing || !selectedDate}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      {isProcessing ? 'Booking...' : 'Confirm Rebook'}
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedJob(null);
                        setSelectedDate(null);
                      }}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={() => handleRebook(job)}
                  variant="outline"
                  className="w-full"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Book Again
                </Button>
              )}

              {job.suggestedRebookDate && (
                <p className="text-xs text-gray-500 mt-2">
                  Suggested rebook date: {formatDate(job.suggestedRebookDate)}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}

