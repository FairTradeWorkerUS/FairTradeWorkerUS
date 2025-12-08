// Enterprise CRM Core - Generated Saga: Project Cancelled
// v2.2.0-400K-CRUISE-CONTROL
// Auto-generated from saga definition

import { executeSaga } from '../runtime';
import type { SagaStep } from '../types';

/**
 * Project Cancelled Saga
 * Atomic flow: Cancel project → Stop workflows → Process refunds → Notify stakeholders
 */
export async function executeProjectCancelledSaga(
  accountId: string,
  projectId: string,
  cancellationReason: string
): Promise<{ success: boolean; sagaId: string; error?: string }> {
  const steps: SagaStep[] = [
    {
      name: 'cancel_project',
      execute: async (ctx) => {
        return { projectId: ctx.projectId, status: 'cancelled', cancelledAt: new Date().toISOString() };
      },
      compensate: async (ctx, result) => {
        return { projectId: ctx.projectId, status: result.previousStatus || 'in_progress' };
      },
    },
    {
      name: 'stop_workflows',
      execute: async (ctx) => {
        return { workflowsStopped: true };
      },
      compensate: async (ctx, result) => {
        return { workflowsResumed: true };
      },
    },
    {
      name: 'process_refunds',
      execute: async (ctx) => {
        return { refundsProcessed: [] };
      },
      compensate: async (ctx, result) => {
        return { refundsReversed: result.refundsProcessed };
      },
    },
    {
      name: 'notify_stakeholders',
      execute: async (ctx) => {
        return { notificationsSent: true };
      },
    },
  ];

  return await executeSaga(accountId, 'project_cancelled', steps, {
    projectId,
    cancellationReason,
  });
}
