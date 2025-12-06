/**
 * Flexible Payout Options Component
 * 
 * Multiple ways for contractors to get paid.
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DollarSign, Clock, Zap, CreditCard, Mail } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

export type PayoutMethod = 'standard_ach' | 'next_day' | 'instant' | 'check' | 'paypal';

interface PayoutOptionsProps {
  contractorId: string;
}

const PAYOUT_METHODS = [
  { 
    value: 'standard_ach', 
    label: 'Standard ACH', 
    fee: 0, 
    time: '2-3 business days',
    icon: Clock,
  },
  { 
    value: 'next_day', 
    label: 'Next Day', 
    fee: 1, 
    time: 'Next business day',
    icon: Clock,
  },
  { 
    value: 'instant', 
    label: 'Instant', 
    fee: 4, 
    time: '30 minutes',
    icon: Zap,
  },
  { 
    value: 'check', 
    label: 'Check', 
    fee: 3, 
    time: 'Mailed weekly',
    icon: Mail,
  },
  { 
    value: 'paypal', 
    label: 'PayPal', 
    fee: 0, 
    time: 'On demand',
    icon: CreditCard,
  },
];

export function PayoutOptions({ contractorId }: PayoutOptionsProps) {
  const [defaultMethod, setDefaultMethod] = useState<PayoutMethod>('standard_ach');
  const [threshold, setThreshold] = useState<string>('');

  const featureEnabled = isEnabled('flexible_payout_options');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Payout Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="default-method">Default Payout Method</Label>
          <Select value={defaultMethod} onValueChange={(v) => setDefaultMethod(v as PayoutMethod)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAYOUT_METHODS.map((method) => (
                <SelectItem key={method.value} value={method.value}>
                  {method.label} - {method.time} {method.fee > 0 && `($${method.fee})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="threshold">Instant Payout Threshold (optional)</Label>
          <div className="flex items-center gap-2 mt-1">
            <DollarSign className="w-4 h-4 text-gray-400" />
            <Input
              id="threshold"
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              placeholder="500"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Use instant payout automatically for payments over this amount
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <p className="text-sm font-semibold mb-2">Available Methods:</p>
          {PAYOUT_METHODS.map((method) => {
            const Icon = method.icon;
            return (
              <div key={method.value} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-gray-500" />
                  <span>{method.label}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{method.time}</div>
                  {method.fee > 0 && (
                    <div className="text-xs text-gray-500">${method.fee} fee</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <Button className="w-full bg-blue-600 hover:bg-blue-700">
          Save Settings
        </Button>
      </CardContent>
    </Card>
  );
}

