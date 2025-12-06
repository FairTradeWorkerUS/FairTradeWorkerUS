/**
 * Project Timeline Tracker Component
 * 
 * Show homeowners exactly where their project stands (reduces "what's happening?" anxiety).
 * 
 * Rules:
 * - Auto-generate timeline from job stages
 * - Update automatically as contractor marks progress
 * - Push notification on each stage change
 * - Show estimated completion vs actual progress
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, Circle, AlertCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

export interface TimelineEvent {
  id: string;
  eventType: TimelineEventType;
  timestamp: Date;
  notes?: string;
  isCompleted: boolean;
}

export type TimelineEventType =
  | 'quote_accepted'
  | 'materials_ordered'
  | 'contractor_en_route'
  | 'work_in_progress'
  | 'wrapping_up'
  | 'job_complete'
  | 'review_requested';

interface ProjectTimelineProps {
  jobId: string;
  currentStatus: string;
}

const eventConfig: Record<TimelineEventType, { label: string; icon: typeof CheckCircle }> = {
  quote_accepted: { label: 'Project booked', icon: CheckCircle },
  materials_ordered: { label: 'Materials on the way', icon: CheckCircle },
  contractor_en_route: { label: 'Contractor en route', icon: Clock },
  work_in_progress: { label: 'Work in progress', icon: Clock },
  wrapping_up: { label: 'Wrapping up', icon: Clock },
  job_complete: { label: 'Job finished', icon: CheckCircle },
  review_requested: { label: 'Review requested', icon: CheckCircle },
};

export function ProjectTimeline({ jobId, currentStatus }: ProjectTimelineProps) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const featureEnabled = isEnabled('project_timeline');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchTimeline = async () => {
      try {
        const response = await fetch(`/api/jobs/${jobId}/timeline`);
        if (response.ok) {
          const data = await response.json();
          setEvents(data.events || []);
        }
      } catch (error) {
        console.error('Error fetching timeline:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTimeline();

    // Subscribe to real-time updates
    const interval = setInterval(fetchTimeline, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, [jobId, featureEnabled]);

  if (!featureEnabled) {
    return null;
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">Loading timeline...</div>
        </CardContent>
      </Card>
    );
  }

  // Determine current stage
  const getCurrentStage = (): TimelineEventType | null => {
    const statusMap: Record<string, TimelineEventType> = {
      'posted': 'quote_accepted',
      'assigned': 'quote_accepted',
      'in_progress': 'work_in_progress',
      'completed': 'job_complete',
    };
    return statusMap[currentStatus] || null;
  };

  const currentStage = getCurrentStage();
  const allEventTypes: TimelineEventType[] = [
    'quote_accepted',
    'materials_ordered',
    'contractor_en_route',
    'work_in_progress',
    'wrapping_up',
    'job_complete',
    'review_requested',
  ];

  const getEventStatus = (eventType: TimelineEventType): 'completed' | 'current' | 'upcoming' => {
    const event = events.find(e => e.eventType === eventType);
    if (event?.isCompleted) return 'completed';
    if (currentStage === eventType) return 'current';
    const currentIndex = allEventTypes.indexOf(currentStage || 'quote_accepted');
    const eventIndex = allEventTypes.indexOf(eventType);
    if (eventIndex <= currentIndex) return 'completed';
    return 'upcoming';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {allEventTypes.map((eventType, index) => {
            const status = getEventStatus(eventType);
            const config = eventConfig[eventType];
            const event = events.find(e => e.eventType === eventType);
            const Icon = config.icon;

            return (
              <div key={eventType} className="flex items-start gap-4">
                {/* Timeline Line */}
                {index < allEventTypes.length - 1 && (
                  <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-gray-200" />
                )}

                {/* Icon */}
                <div className="relative z-10">
                  {status === 'completed' ? (
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                  ) : status === 'current' ? (
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center animate-pulse">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-300">
                      <Circle className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pt-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{config.label}</h4>
                    {status === 'current' && (
                      <Badge variant="default" className="bg-blue-600">
                        Current
                      </Badge>
                    )}
                  </div>
                  {event?.timestamp && (
                    <p className="text-sm text-gray-500">
                      {new Date(event.timestamp).toLocaleString()}
                    </p>
                  )}
                  {event?.notes && (
                    <p className="text-sm text-gray-600 mt-1">{event.notes}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

