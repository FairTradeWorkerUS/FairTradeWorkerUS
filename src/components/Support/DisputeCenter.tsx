/**
 * Dispute Resolution Center Component
 * 
 * Fair, efficient resolution of disputes between parties.
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Camera, Clock, CheckCircle, XCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface DisputeCenterProps {
  jobId: string;
  userRole: 'homeowner' | 'contractor';
}

export type DisputeStatus = 'draft' | 'submitted' | 'in_review' | 'resolved';
export type DisputeOutcome = 'full_refund' | 'partial_refund' | 'payment_released' | 'additional_work' | 'no_action';

export function DisputeCenter({ jobId, userRole }: DisputeCenterProps) {
  const [status, setStatus] = useState<DisputeStatus>('draft');
  const [outcome, setOutcome] = useState<DisputeOutcome | null>(null);

  const featureEnabled = isEnabled('dispute_resolution');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Dispute Resolution Center
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {status === 'draft' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Having an issue with this job? We're here to help resolve it fairly.
            </p>
            <Button
              onClick={() => setStatus('submitted')}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              File a Dispute
            </Button>
          </div>
        )}

        {status === 'in_review' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <span className="font-semibold">Under Review</span>
            </div>
            <p className="text-sm text-gray-600">
              Our support team is reviewing your dispute. We'll contact you within 48 hours.
            </p>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-600">
                <strong>Evidence submitted:</strong> Photos, communication history, invoice
              </p>
            </div>
          </div>
        )}

        {status === 'resolved' && outcome && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-semibold">Dispute Resolved</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="font-semibold mb-2">Resolution:</p>
              <p className="text-sm text-gray-700">
                {outcome === 'full_refund' && 'Full refund approved'}
                {outcome === 'partial_refund' && 'Partial refund approved'}
                {outcome === 'payment_released' && 'Payment released to contractor'}
                {outcome === 'additional_work' && 'Additional work required'}
                {outcome === 'no_action' && 'No action - insufficient evidence'}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

