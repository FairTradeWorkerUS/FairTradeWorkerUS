/**
 * Fraud Detection System Component
 * 
 * Identify and prevent fraudulent activity.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, AlertTriangle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface FraudDetectionProps {
  isAdmin: boolean;
}

export function FraudDetection({ isAdmin }: FraudDetectionProps) {
  const featureEnabled = isEnabled('fraud_detection');

  if (!featureEnabled || !isAdmin) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-red-600" />
          Fraud Detection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No fraud flags detected</p>
        </div>
      </CardContent>
    </Card>
  );
}

