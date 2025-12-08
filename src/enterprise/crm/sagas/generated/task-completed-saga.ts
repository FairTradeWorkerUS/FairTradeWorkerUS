// Enterprise CRM Core - Generated Saga: Task Completed
// v2.2.0-400K-CRUISE-CONTROL
// Auto-generated from saga definition

import { executeSaga } from '../runtime';
import type { SagaStep } from '../types';

/**
 * Task Completed Saga
 * Atomic flow: Complete task → Update project progress → Check milestone → Send notifications
 */
export async function executeTaskCompletedSaga(
  accountId: string,
  taskId: string,
  projectId: string
): Promise<{ success: boolean; sagaId: string; error?: string }> {
  const steps: SagaStep[] = [
    {
      name: 'mark_task_completed',
      execute: async (ctx) => {
        return { taskId, status: 'done', completedAt: new Date().toISOString() };
      },
      compensate: async (ctx, result) => {
        return { taskId, status: result.previousStatus || 'in_progress' };
      },
    },
    {
      name: 'update_project_progress',
      execute: async (ctx) => {
        return { projectId: ctx.projectId, progressUpdated: true };
      },
      compensate: async (ctx, result) => {
        return { projectId: ctx.projectId, progressReverted: true };
      },
    },
    {
      name: 'check_milestone_completion',
      execute: async (ctx) => {
        return { milestoneChecked: true, milestonesCompleted: [] };
      },
      compensate: async (ctx, result) => {
        return { milestonesReverted: result.milestonesCompleted };
      },
    },
    {
      name: 'send_completion_notification',
      execute: async (ctx) => {
        return { notificationsSent: true };
      },
    },
  ];

  return await executeSaga(accountId, 'task_completed', steps, {
    taskId,
    projectId,
  });
}
