/**
 * Price Confidence Indicator Component
 * 
 * Show homeowners how this quote compares to similar jobs (builds trust in pricing).
 * 
 * Rules:
 * - When homeowner views a quote
 * - Compare to similar completed jobs (same service type, same region, similar scope)
 * - Show where this quote falls: Below average / Average / Above average
 * - Explain why (if above: "This contractor has 4.9 stars and 200+ jobs")
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus, Info, Star } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface PriceConfidenceProps {
  quoteId: string;
  quoteAmount: number;
  serviceType: string;
  region: string;
  contractorRating?: number;
  contractorJobsCompleted?: number;
}

interface PriceComparison {
  position: 'below' | 'average' | 'above';
  percentage: number;
  averagePrice: number;
  confidence: number;
}

export function PriceConfidence({
  quoteId,
  quoteAmount,
  serviceType,
  region,
  contractorRating,
  contractorJobsCompleted,
}: PriceConfidenceProps) {
  const [comparison, setComparison] = useState<PriceComparison | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const featureEnabled = isEnabled('price_confidence');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchComparison = async () => {
      try {
        const response = await fetch(
          `/api/intelligence/price-comparison?serviceType=${encodeURIComponent(serviceType)}&region=${encodeURIComponent(region)}&amount=${quoteAmount}`
        );

        if (response.ok) {
          const data = await response.json();
          setComparison(data);
        }
      } catch (error) {
        console.error('Error fetching price comparison:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchComparison();
  }, [quoteId, quoteAmount, serviceType, region, featureEnabled]);

  if (!featureEnabled || isLoading || !comparison) {
    return null;
  }

  // Don't show if we don't have enough data
  if (comparison.confidence < 10) {
    return null;
  }

  const getPositionColor = () => {
    switch (comparison.position) {
      case 'below':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'average':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'above':
        return 'bg-orange-100 text-orange-700 border-orange-200';
    }
  };

  const getPositionIcon = () => {
    switch (comparison.position) {
      case 'below':
        return <TrendingDown className="w-4 h-4" />;
      case 'average':
        return <Minus className="w-4 h-4" />;
      case 'above':
        return <TrendingUp className="w-4 h-4" />;
    }
  };

  const getPositionText = () => {
    switch (comparison.position) {
      case 'below':
        return 'Below average';
      case 'average':
        return 'Average';
      case 'above':
        return 'Above average';
    }
  };

  return (
    <Card className="border-2">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <Badge className={getPositionColor()}>
              {getPositionIcon()}
              <span className="ml-1">{getPositionText()}</span>
            </Badge>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-500 hover:text-gray-700"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-gray-700 mb-2">
          This quote is {comparison.position === 'average' ? 'about ' : ''}
          {comparison.position === 'below' ? `${Math.abs(comparison.percentage)}% below ` : ''}
          {comparison.position === 'above' ? `${comparison.percentage}% above ` : ''}
          average for {serviceType} in {region}
        </p>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t space-y-2">
            <div className="text-xs text-gray-600">
              <strong>Average price:</strong> ${comparison.averagePrice.toLocaleString()}
            </div>
            {comparison.position === 'above' && contractorRating && (
              <div className="text-xs text-gray-600">
                <strong>Why above average:</strong> This contractor has{' '}
                {contractorRating && (
                  <>
                    <Star className="w-3 h-3 inline text-yellow-500" /> {contractorRating.toFixed(1)} stars
                  </>
                )}
                {contractorJobsCompleted && ` and ${contractorJobsCompleted}+ completed jobs`}
              </div>
            )}
            <div className="text-xs text-gray-500">
              Based on {comparison.confidence} similar completed jobs
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

