/**
 * Platform Fee Transparency Component
 * 
 * Show exactly where money goes (builds trust).
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info, Shield, CheckCircle, Wrench, HelpCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface FeeTransparencyProps {
  jobTotal: number;
  platformFee: number;
  contractorReceives: number;
  isHomeowner?: boolean;
}

export function FeeTransparency({
  jobTotal,
  platformFee,
  contractorReceives,
  isHomeowner = true,
}: FeeTransparencyProps) {
  const featureEnabled = isEnabled('fee_transparency');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card className="border-2 border-green-200 bg-green-50">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-green-600" />
          <h3 className="font-semibold">Payment Breakdown</h3>
        </div>

        <div className="bg-white rounded-lg p-3 space-y-2 border border-green-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Job total:</span>
            <span className="font-semibold">${jobTotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Platform fee:</span>
            <span className="font-semibold">${platformFee.toFixed(2)}</span>
          </div>
          <div className="pt-2 border-t">
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                {isHomeowner ? 'Your contractor receives:' : 'You receive:'}
              </span>
              <span className="text-lg font-bold text-green-600">
                ${contractorReceives.toFixed(2)} (100%)
              </span>
            </div>
          </div>
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer text-gray-600 flex items-center gap-1">
            <HelpCircle className="w-4 h-4" />
            What does the platform fee cover?
          </summary>
          <div className="mt-2 space-y-1 text-xs text-gray-600 pl-5">
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              <span>Payment processing & security</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              <span>Background checks & verification</span>
            </div>
            <div className="flex items-center gap-1">
              <Wrench className="w-3 h-3" />
              <span>Support services & dispute resolution</span>
            </div>
            <div className="flex items-center gap-1">
              <HelpCircle className="w-3 h-3" />
              <span>Platform development & maintenance</span>
            </div>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}

