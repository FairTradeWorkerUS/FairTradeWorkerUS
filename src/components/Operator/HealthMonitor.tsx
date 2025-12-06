/**
 * Territory Health Monitor Component
 * 
 * Alert operators to issues in their territory.
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface HealthMonitorProps {
  territoryId: string;
}

export function HealthMonitor({ territoryId }: HealthMonitorProps) {
  const [alerts, setAlerts] = useState<Array<{
    id: string;
    type: 'warning' | 'critical' | 'opportunity';
    message: string;
    suggestedAction?: string;
  }>>([]);

  const featureEnabled = isEnabled('territory_health_monitor');

  if (!featureEnabled) {
    return null;
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'warning':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'opportunity':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Territory Health Monitor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">All systems healthy</p>
            <p className="text-xs mt-1">No alerts at this time</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <Card key={alert.id} className={`border-2 ${getAlertColor(alert.type)}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold mb-1">{alert.message}</p>
                    {alert.suggestedAction && (
                      <p className="text-sm opacity-90">{alert.suggestedAction}</p>
                    )}
                  </div>
                  <Badge variant="outline">{alert.type}</Badge>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  );
}

