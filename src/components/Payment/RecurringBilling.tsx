/**
 * Recurring Billing Component
 * 
 * Automatic billing for maintenance plans and subscriptions.
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Repeat, Pause, Play, X } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface RecurringBillingProps {
  contractorId?: string;
  homeownerId?: string;
}

export function RecurringBilling({ contractorId, homeownerId }: RecurringBillingProps) {
  const featureEnabled = isEnabled('recurring_billing');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Repeat className="w-5 h-5" />
          Recurring Billing
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <p className="text-sm text-gray-600 mb-4">
          Set up automatic payments for maintenance plans and subscriptions.
        </p>
        <Button className="w-full bg-blue-600 hover:bg-blue-700">
          Set Up Recurring Billing
        </Button>
      </CardContent>
    </Card>
  );
}

