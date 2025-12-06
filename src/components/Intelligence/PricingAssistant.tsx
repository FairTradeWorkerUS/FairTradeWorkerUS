/**
 * Intelligent Pricing Assistant Component
 * 
 * Help contractors price jobs accurately and competitively.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, DollarSign, Target } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface PricingAssistantProps {
  serviceType: string;
  region: string;
  currentPrice: number;
  onPriceSuggestion: (suggestedPrice: number) => void;
}

export function PricingAssistant({
  serviceType,
  region,
  currentPrice,
  onPriceSuggestion,
}: PricingAssistantProps) {
  const [suggestion, setSuggestion] = useState<{
    marketRange: { min: number; max: number };
    percentile: number;
    winRate: number;
    suggestedPrice?: number;
  } | null>(null);

  const featureEnabled = isEnabled('intelligent_pricing_assistant');

  React.useEffect(() => {
    if (!featureEnabled) return;

    // Fetch pricing suggestions
    const fetchSuggestion = async () => {
      try {
        const response = await fetch(
          `/api/intelligence/pricing-assistant?serviceType=${serviceType}&region=${region}&currentPrice=${currentPrice}`
        );
        if (response.ok) {
          const data = await response.json();
          setSuggestion(data);
        }
      } catch (error) {
        console.error('Error fetching pricing suggestion:', error);
      }
    };

    fetchSuggestion();
  }, [serviceType, region, currentPrice, featureEnabled]);

  if (!featureEnabled || !suggestion) {
    return null;
  }

  const isInRange = currentPrice >= suggestion.marketRange.min && currentPrice <= suggestion.marketRange.max;

  return (
    <Card className="border-2 border-purple-200 bg-purple-50">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold">Pricing Assistant</h3>
        </div>

        <div className="bg-white rounded-lg p-3 border border-purple-200 space-y-2">
          <div>
            <div className="text-xs text-gray-600 mb-1">Market Range</div>
            <div className="font-semibold">
              ${suggestion.marketRange.min.toLocaleString()} - ${suggestion.marketRange.max.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-1">Your Position</div>
            <Badge variant={isInRange ? 'default' : 'outline'}>
              {suggestion.percentile}th percentile
            </Badge>
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-1">Win Rate Prediction</div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-600" />
              <span className="font-semibold">{suggestion.winRate}%</span>
            </div>
          </div>
          {suggestion.suggestedPrice && (
            <div className="pt-2 border-t">
              <div className="text-xs text-gray-600 mb-1">Suggested Price</div>
              <div className="font-bold text-lg text-purple-600">
                ${suggestion.suggestedPrice.toLocaleString()}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

