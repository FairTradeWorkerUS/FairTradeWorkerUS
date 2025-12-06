/**
 * Market Health Dashboard Component
 * 
 * Show platform operators the health of each market (supply/demand balance).
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface MarketHealthProps {
  territoryId?: string;
}

export function MarketHealth({ territoryId }: MarketHealthProps) {
  const featureEnabled = isEnabled('market_health_dashboard');
  if (!featureEnabled) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-green-600" />
          <h3 className="font-semibold">Market Health</h3>
        </div>
        <p className="text-sm text-gray-600">Market health dashboard coming soon...</p>
      </CardContent>
    </Card>
  );
}

