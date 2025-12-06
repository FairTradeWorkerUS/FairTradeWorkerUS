/**
 * Automated Status Updates Component
 * 
 * Automatic notifications to homeowners about job status.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Bell, MessageSquare } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface AutoStatusProps {
  contractorId: string;
}

const NOTIFICATION_TYPES = [
  { key: 'quote_sent', label: 'Quote sent notification' },
  { key: 'quote_accepted', label: 'Quote accepted confirmation' },
  { key: 'day_before', label: 'Day-before reminder' },
  { key: 'on_way', label: '"On my way" notification' },
  { key: 'arrived', label: '"Arrived" notification' },
  { key: 'work_complete', label: '"Work complete" notification' },
  { key: 'invoice_sent', label: 'Invoice sent notification' },
];

export function AutoStatus({ contractorId }: AutoStatusProps) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    quote_sent: true,
    quote_accepted: true,
    day_before: true,
    on_way: true,
    arrived: true,
    work_complete: true,
    invoice_sent: true,
  });

  const featureEnabled = isEnabled('auto_status_updates');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Automated Status Updates</h3>
        </div>
        <p className="text-sm text-gray-600">
          Automatically notify homeowners about job progress. Customize which notifications to send.
        </p>
        <div className="space-y-3">
          {NOTIFICATION_TYPES.map((type) => (
            <div key={type.key} className="flex items-center justify-between">
              <Label htmlFor={type.key} className="text-sm">{type.label}</Label>
              <Switch
                id={type.key}
                checked={enabled[type.key] || false}
                onCheckedChange={(checked) =>
                  setEnabled({ ...enabled, [type.key]: checked })
                }
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

