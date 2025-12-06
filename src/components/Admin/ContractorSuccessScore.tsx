/**
 * Contractor Success Score Component
 * 
 * Internal metric to identify contractors who need support (not punishment).
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, AlertCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface ContractorSuccessScoreProps {
  contractorId: string;
  isAdmin?: boolean;
}

export function ContractorSuccessScore({ contractorId, isAdmin = false }: ContractorSuccessScoreProps) {
  const featureEnabled = isEnabled('contractor_success_score');
  if (!featureEnabled) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Success Score</h3>
        </div>
        <p className="text-sm text-gray-600">Success score tracking coming soon...</p>
      </CardContent>
    </Card>
  );
}

