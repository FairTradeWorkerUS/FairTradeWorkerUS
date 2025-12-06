/**
 * Split Payments Component
 * 
 * Let homeowners split payment between people or cards.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X, Mail, DollarSign } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface PaymentSplit {
  id: string;
  name: string;
  email?: string;
  amount: number;
  paymentMethod?: string;
}

interface SplitPaymentsProps {
  totalAmount: number;
  onSplitComplete: (splits: PaymentSplit[]) => Promise<void>;
}

export function SplitPayments({ totalAmount, onSplitComplete }: SplitPaymentsProps) {
  const [splits, setSplits] = useState<PaymentSplit[]>([
    { id: '1', name: 'Me', amount: totalAmount },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const featureEnabled = isEnabled('split_payments');

  if (!featureEnabled) {
    return null;
  }

  const addSplit = () => {
    setSplits([...splits, { id: Date.now().toString(), name: '', amount: 0 }]);
  };

  const removeSplit = (id: string) => {
    if (splits.length > 1) {
      setSplits(splits.filter(s => s.id !== id));
    }
  };

  const updateSplit = (id: string, field: keyof PaymentSplit, value: string | number) => {
    setSplits(splits.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const totalSplit = splits.reduce((sum, s) => sum + s.amount, 0);
  const isValid = totalSplit === totalAmount && splits.every(s => s.name && s.amount > 0);

  const handleComplete = async () => {
    if (!isValid) {
      toast.error('Total must equal job amount and all fields must be filled');
      return;
    }
    setIsProcessing(true);
    try {
      await onSplitComplete(splits);
      toast.success('Split payment setup complete');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200 bg-purple-50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-6 h-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Split Payment
            </h3>
            <p className="text-sm text-gray-600">
              Divide payment between multiple people or payment methods
            </p>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          {splits.map((split, index) => (
            <div key={split.id} className="bg-white rounded-lg p-3 border">
              <div className="flex items-start justify-between mb-2">
                <Label className="text-sm font-medium">Person {index + 1}</Label>
                {splits.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSplit(split.id)}
                    className="h-6 w-6 p-0 text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="Name"
                  value={split.name}
                  onChange={(e) => updateSplit(split.id, 'name', e.target.value)}
                />
                <Input
                  type="email"
                  placeholder="Email (optional)"
                  value={split.email || ''}
                  onChange={(e) => updateSplit(split.id, 'email', e.target.value)}
                />
                <div className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  <Input
                    type="number"
                    placeholder="Amount"
                    value={split.amount}
                    onChange={(e) => updateSplit(split.id, 'amount', parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button
          onClick={addSplit}
          variant="outline"
          className="w-full mb-4"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Another Person
        </Button>

        <div className="bg-white rounded-lg p-3 mb-4 border">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Total:</span>
            <span className={`text-lg font-bold ${totalSplit === totalAmount ? 'text-green-600' : 'text-red-600'}`}>
              ${totalSplit.toFixed(2)} / ${totalAmount.toFixed(2)}
            </span>
          </div>
          {totalSplit !== totalAmount && (
            <p className="text-xs text-red-600 mt-1">
              Total must equal ${totalAmount.toFixed(2)}
            </p>
          )}
        </div>

        <Button
          onClick={handleComplete}
          disabled={!isValid || isProcessing}
          className="w-full bg-purple-600 hover:bg-purple-700"
        >
          {isProcessing ? 'Processing...' : 'Complete Split Payment'}
        </Button>
      </CardContent>
    </Card>
  );
}

