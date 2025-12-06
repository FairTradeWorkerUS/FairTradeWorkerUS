/**
 * Appointment Reminders Component
 * 
 * Automated reminders to reduce no-shows and forgotten appointments.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Bell, Calendar, Clock } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface RemindersProps {
  appointmentId: string;
  appointmentDate: Date;
  isContractor?: boolean;
}

const REMINDER_SCHEDULE = [
  { key: 'week_before', label: '1 week before', time: '7 days' },
  { key: 'day_before', label: '1 day before', time: '24 hours' },
  { key: 'hours_before', label: '2 hours before', time: '2 hours' },
  { key: 'on_arrival', label: 'On arrival', time: 'When contractor arrives' },
];

export function Reminders({
  appointmentId,
  appointmentDate,
  isContractor = false,
}: RemindersProps) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    week_before: true,
    day_before: true,
    hours_before: true,
    on_arrival: true,
  });

  const featureEnabled = isEnabled('appointment_reminders');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Appointment Reminders</h3>
        </div>
        <p className="text-sm text-gray-600">
          {isContractor
            ? 'Get reminders about your upcoming appointments'
            : 'Get reminders about your scheduled appointments'}
        </p>
        <div className="space-y-3">
          {REMINDER_SCHEDULE.map((reminder) => (
            <div key={reminder.key} className="flex items-center justify-between">
              <div>
                <Label htmlFor={reminder.key} className="text-sm">{reminder.label}</Label>
                <p className="text-xs text-gray-500">{reminder.time}</p>
              </div>
              <Switch
                id={reminder.key}
                checked={enabled[reminder.key] || false}
                onCheckedChange={(checked) =>
                  setEnabled({ ...enabled, [reminder.key]: checked })
                }
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

