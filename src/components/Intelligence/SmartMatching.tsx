/**
 * Smart Matching Engine Component
 * 
 * Match homeowners with ideal contractors.
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Star, MapPin, Clock, CheckCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface SmartMatchingProps {
  jobId: string;
  matchQuality: number;
  matchFactors: string[];
}

export function SmartMatching({ jobId, matchQuality, matchFactors }: SmartMatchingProps) {
  const featureEnabled = isEnabled('smart_matching_engine');

  if (!featureEnabled) {
    return null;
  }

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-700';
    if (score >= 60) return 'bg-yellow-100 text-yellow-700';
    return 'bg-orange-100 text-orange-700';
  };

  return (
    <Card className="border-2 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Smart Match</h3>
          <Badge className={getQualityColor(matchQuality)}>
            {matchQuality}/100
          </Badge>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">Why this match:</p>
          <ul className="space-y-1 text-xs text-gray-700">
            {matchFactors.map((factor, index) => (
              <li key={index} className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-green-600" />
                {factor}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

