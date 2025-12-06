/**
 * Local Marketing Support Component
 * 
 * Marketing tools customized for each territory.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Megaphone, Download, TrendingUp } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface LocalMarketingProps {
  territoryId: string;
}

export function LocalMarketing({ territoryId }: LocalMarketingProps) {
  const featureEnabled = isEnabled('local_marketing_support');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="w-5 h-5" />
          Local Marketing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" className="h-20 flex-col">
            <Download className="w-6 h-6 mb-2" />
            <span className="text-xs">Marketing Assets</span>
          </Button>
          <Button variant="outline" className="h-20 flex-col">
            <TrendingUp className="w-6 h-6 mb-2" />
            <span className="text-xs">Campaigns</span>
          </Button>
        </div>
        <p className="text-sm text-gray-600">
          Access co-branded materials, local landing pages, and campaign tools.
        </p>
      </CardContent>
    </Card>
  );
}

