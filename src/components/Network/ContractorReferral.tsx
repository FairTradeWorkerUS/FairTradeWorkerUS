/**
 * Contractor-to-Contractor Referrals Component
 * 
 * Let contractors refer jobs to each other (plumber finds electrical issue, refers electrician).
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, ArrowRight, CheckCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface ContractorReferralProps {
  jobId: string;
  onRefer: (contractorId: string, specialty: string) => Promise<void>;
}

export function ContractorReferral({ jobId, onRefer }: ContractorReferralProps) {
  const featureEnabled = isEnabled('contractor_to_contractor_referrals');
  if (!featureEnabled) return null;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-5 h-5 text-blue-600" />
          <span className="font-semibold">Refer to Network</span>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          Found work outside your expertise? Refer it to a trusted contractor.
        </p>
        <Button variant="outline" size="sm" className="w-full">
          <ArrowRight className="w-4 h-4 mr-2" />
          Find Contractor
        </Button>
      </CardContent>
    </Card>
  );
}

