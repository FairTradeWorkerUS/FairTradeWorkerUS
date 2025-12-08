// Enterprise CRM Core - Generated Saga: Expense Rejected
// v2.2.0-400K-CRUISE-CONTROL

import { executeSaga } from '../runtime';
import type { SagaStep } from '../types';

export async function executeExpenseRejectedSaga(
  accountId: string,
  expenseId: string,
  rejectorId: string,
  reason: string
): Promise<{ success: boolean; sagaId: string; error?: string }> {
  const steps: SagaStep[] = [
    {
      name: 'reject_expense',
      execute: async (ctx) => {
        return { expenseId: ctx.expenseId, status: 'rejected', rejectorId: ctx.rejectorId, reason: ctx.reason };
      },
      compensate: async (ctx, result) => {
        // Rollback: revert rejection
      },
    },
    {
      name: 'notify_submitter',
      execute: async (ctx) => {
        return { notificationSent: true };
      },
    },
    {
      name: 'release_reserved_budget',
      execute: async (ctx) => {
        return { budgetReleased: true };
      },
      compensate: async (ctx, result) => {
        // Rollback: re-reserve budget
      },
    },
  ];

  return await executeSaga(accountId, 'expense_rejected', steps, { expenseId, rejectorId, reason });
}
