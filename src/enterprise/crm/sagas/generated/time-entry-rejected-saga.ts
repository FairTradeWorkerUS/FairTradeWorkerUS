// Enterprise CRM Core - Generated Saga: Time Entry Rejected
// v2.2.0-400K-CRUISE-CONTROL

import { executeSaga } from '../runtime';
import type { SagaStep } from '../types';

export async function executeTimeEntryRejectedSaga(
  accountId: string,
  timeEntryId: string,
  rejectorId: string,
  rejectionReason: string
): Promise<{ success: boolean; sagaId: string; error?: string }> {
  const steps: SagaStep[] = [
    {
      name: 'reject_time_entry',
      execute: async (ctx) => {
        return { timeEntryId: ctx.timeEntryId, status: 'rejected', rejectorId: ctx.rejectorId, rejectionReason: ctx.rejectionReason, rejectedAt: new Date().toISOString() };
      },
      compensate: async (ctx, result) => {
        // Rollback: revert rejection
      },
    },
    {
      name: 'reverse_payroll',
      execute: async (ctx) => {
        return { payrollReversed: true };
      },
      compensate: async (ctx, result) => {
        // Rollback: re-apply payroll
      },
    },
    {
      name: 'notify_employee',
      execute: async (ctx) => {
        return { notificationSent: true };
      },
    },
    {
      name: 'update_project_budget',
      execute: async (ctx) => {
        return { budgetUpdated: true };
      },
      compensate: async (ctx, result) => {
        // Rollback: revert budget update
      },
    },
  ];

  return await executeSaga(accountId, 'time_entry_rejected', steps, { timeEntryId, rejectorId, rejectionReason });
}
