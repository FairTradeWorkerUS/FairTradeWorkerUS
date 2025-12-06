/**
 * Contractor Comparison Card Component
 * 
 * Let homeowners compare contractors side-by-side (not just list view).
 * 
 * Rules:
 * - Homeowner can "Add to compare" on any contractor profile (up to 3)
 * - Floating compare button shows count: "Compare (2)"
 * - Click opens side-by-side comparison view
 * - Shows: Rating, Jobs completed, Response time, Price range, Reviews snippet
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Star, Briefcase, Clock, DollarSign, MessageSquare } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

export interface ContractorForComparison {
  id: string;
  name: string;
  rating: number;
  jobsCompleted: number;
  responseTime: string;
  priceRange: string; // e.g., "$$"
  reviewKeywords: string[];
  specialties: string[];
  avatarUrl?: string;
}

interface CompareCardProps {
  contractors: ContractorForComparison[];
  onRemove: (contractorId: string) => void;
  onRequestQuote: (contractorId: string) => void;
}

export function CompareCard({
  contractors,
  onRemove,
  onRequestQuote,
}: CompareCardProps) {
  const featureEnabled = isEnabled('contractor_comparison');

  if (!featureEnabled || contractors.length === 0) {
    return null;
  }

  const maxCompare = 3;
  const displayContractors = contractors.slice(0, maxCompare);

  const getPriceRangeSymbols = (range: string) => {
    const count = range.length;
    return '$'.repeat(count);
  };

  return (
    <Card className="border-2">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Compare Contractors</h3>
          <Badge variant="outline">
            {displayContractors.length} of {maxCompare}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayContractors.map((contractor) => (
            <Card key={contractor.id} className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 h-6 w-6 p-0"
                onClick={() => onRemove(contractor.id)}
              >
                <X className="w-4 h-4" />
              </Button>

              <CardContent className="p-4 space-y-4">
                {/* Header */}
                <div className="text-center">
                  {contractor.avatarUrl ? (
                    <img
                      src={contractor.avatarUrl}
                      alt={contractor.name}
                      className="w-16 h-16 rounded-full mx-auto mb-2"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-200 mx-auto mb-2 flex items-center justify-center">
                      <span className="text-xl font-semibold text-gray-500">
                        {contractor.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <h4 className="font-semibold">{contractor.name}</h4>
                </div>

                {/* Stats */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      Rating
                    </span>
                    <span className="font-semibold">{contractor.rating.toFixed(1)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      Jobs
                    </span>
                    <span className="font-semibold">{contractor.jobsCompleted}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Response
                    </span>
                    <span className="font-semibold">{contractor.responseTime}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      Price
                    </span>
                    <span className="font-semibold">
                      {getPriceRangeSymbols(contractor.priceRange)}
                    </span>
                  </div>
                </div>

                {/* Review Keywords */}
                {contractor.reviewKeywords.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Top Reviews:</p>
                    <div className="flex flex-wrap gap-1">
                      {contractor.reviewKeywords.slice(0, 3).map((keyword, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Request Quote Button */}
                <Button
                  onClick={() => onRequestQuote(contractor.id)}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Request Quote
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {contractors.length < maxCompare && (
          <p className="text-sm text-gray-500 text-center mt-4">
            Add {maxCompare - contractors.length} more contractor{maxCompare - contractors.length > 1 ? 's' : ''} to compare
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// Floating Compare Button Component
interface FloatingCompareButtonProps {
  count: number;
  onClick: () => void;
}

export function FloatingCompareButton({ count, onClick }: FloatingCompareButtonProps) {
  const featureEnabled = isEnabled('contractor_comparison');

  if (!featureEnabled || count === 0) {
    return null;
  }

  return (
    <Button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 bg-blue-600 hover:bg-blue-700 shadow-lg h-12 px-4"
      size="lg"
    >
      <MessageSquare className="w-5 h-5 mr-2" />
      Compare ({count})
    </Button>
  );
}

