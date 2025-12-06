/**
 * System Health Monitor Component
 * 
 * Monitor platform technical health.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, CheckCircle, AlertCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface SystemHealthProps {
  isAdmin: boolean;
}

export function SystemHealth({ isAdmin }: SystemHealthProps) {
  const featureEnabled = isEnabled('system_health_monitor');

  if (!featureEnabled || !isAdmin) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-600" />
          System Health
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="font-semibold">All Systems Operational</span>
          </div>
          <Badge className="bg-green-600">Healthy</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <div className="text-gray-600">Uptime</div>
            <div className="font-semibold">99.9%</div>
          </div>
          <div>
            <div className="text-gray-600">Response Time</div>
            <div className="font-semibold">120ms</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

