/**
 * Expense Reimbursement Component
 * 
 * Track and charge for materials purchased for a job.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Camera, Plus, Trash2, DollarSign } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  receiptUrl?: string;
  markupPercent: number;
}

interface ExpenseReimbursementProps {
  jobId: string;
  onExpenseAdd: (expense: Omit<Expense, 'id'>) => Promise<void>;
}

export function ExpenseReimbursement({ jobId, onExpenseAdd }: ExpenseReimbursementProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  const featureEnabled = isEnabled('expense_reimbursement');

  if (!featureEnabled) {
    return null;
  }

  const addExpense = () => {
    setExpenses([...expenses, {
      id: Date.now().toString(),
      description: '',
      amount: 0,
      category: 'materials',
      markupPercent: 0,
    }]);
    setIsAdding(true);
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const updateExpense = (id: string, field: keyof Expense, value: string | number) => {
    setExpenses(expenses.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const totalExpenses = expenses.reduce((sum, e) => {
    const withMarkup = e.amount * (1 + e.markupPercent / 100);
    return sum + withMarkup;
  }, 0);

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Expense Reimbursement</h3>
          <Button onClick={addExpense} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        </div>

        {expenses.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No expenses logged yet</p>
            <p className="text-xs mt-1">Add materials and supplies purchased for this job</p>
          </div>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div key={expense.id} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <Input
                      placeholder="Description"
                      value={expense.description}
                      onChange={(e) => updateExpense(expense.id, 'description', e.target.value)}
                    />
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center gap-1">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <Input
                          type="number"
                          placeholder="Amount"
                          value={expense.amount}
                          onChange={(e) => updateExpense(expense.id, 'amount', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <Input
                        type="number"
                        placeholder="Markup %"
                        value={expense.markupPercent}
                        onChange={(e) => updateExpense(expense.id, 'markupPercent', parseFloat(e.target.value) || 0)}
                        className="w-24"
                      />
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExpense(expense.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <Button variant="outline" size="sm" className="w-full">
                  <Camera className="w-4 h-4 mr-2" />
                  Add Receipt Photo
                </Button>
              </div>
            ))}
          </div>
        )}

        {expenses.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-3 border-t">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Total (with markup):</span>
              <span className="text-lg font-bold">${totalExpenses.toFixed(2)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

