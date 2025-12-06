/**
 * Financing Options Component
 * 
 * Help homeowners finance larger projects.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CreditCard, CheckCircle, Info } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface FinancingProps {
  jobAmount: number;
  onApply: (term: number) => Promise<void>;
}

const FINANCING_TERMS = [
  { months: 6, apr: 6.99 },
  { months: 12, apr: 8.99 },
  { months: 24, apr: 12.99 },
  { months: 36, apr: 16.99 },
  { months: 60, apr: 24.99 },
];

export function Financing({ jobAmount, onApply }: FinancingProps) {
  const [selectedTerm, setSelectedTerm] = useState<number>(12);
  const [isApplying, setIsApplying] = useState(false);

  const featureEnabled = isEnabled('financing_options');
  const minimumAmount = 1000;

  if (!featureEnabled || jobAmount < minimumAmount) {
    return null;
  }

  const selectedTermData = FINANCING_TERMS.find(t => t.months === selectedTerm);
  const monthlyPayment = selectedTermData
    ? Math.round((jobAmount * (1 + selectedTermData.apr / 100)) / selectedTermData.months)
    : 0;

  const handleApply = async () => {
    setIsApplying(true);
    try {
      await onApply(selectedTerm);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Pay Over Time
            </h3>
            <p className="text-sm text-gray-600">
              Finance your project with flexible payment options
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 mb-4 border border-blue-200">
          <div className="mb-3">
            <Label className="text-sm font-medium mb-2 block">Choose Term</Label>
            <Select
              value={selectedTerm.toString()}
              onValueChange={(v) => setSelectedTerm(parseInt(v))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FINANCING_TERMS.map((term) => (
                  <SelectItem key={term.months} value={term.months.toString()}>
                    {term.months} months - {term.apr}% APR
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 pt-3 border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Monthly payment:</span>
              <span className="font-semibold text-lg">${monthlyPayment.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Total cost:</span>
              <span className="font-semibold">${(monthlyPayment * selectedTerm).toFixed(2)}</span>
            </div>
            {selectedTermData && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Info className="w-3 h-3" />
                <span>APR: {selectedTermData.apr}%</span>
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={handleApply}
          disabled={isApplying}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {isApplying ? 'Applying...' : 'Apply for Financing'}
        </Button>

        <p className="text-xs text-gray-500 mt-3 text-center">
          Soft credit check - no impact on your credit score. Instant decision.
        </p>
      </CardContent>
    </Card>
  );
}

