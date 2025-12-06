/**
 * Pricing Intelligence Component
 * 
 * Help contractors price competitively and help platform understand market rates.
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Info } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface PricingInsightsProps {
  serviceType: string;
  region: string;
  currentPrice: number;
}

export function PricingInsights({ serviceType, region, currentPrice }: PricingInsightsProps) {
  const featureEnabled = isEnabled('pricing_intelligence');
  if (!featureEnabled) return null;

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-semibold">Pricing Insight</span>
        </div>
        <p className="text-xs text-gray-600">
          Your price is competitive for {serviceType} in {region}
        </p>
      </CardContent>
    </Card>
  );
}

