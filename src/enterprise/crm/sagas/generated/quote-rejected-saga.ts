// Enterprise CRM Core - Generated Saga: Quote Rejected
// v2.2.0-400K-CRUISE-CONTROL
// Auto-generated from saga definition

import { executeSaga } from '../runtime';
import type { SagaStep } from '../types';

/**
 * Quote Rejected Saga
 * Atomic flow: Mark quote rejected → Update opportunity → Log feedback → Trigger follow-up
 */
export async function executeQuoteRejectedSaga(
  accountId: string,
  quoteId: string,
  rejectionReason: string,
  opportunityId?: string
): Promise<{ success: boolean; sagaId: string; error?: string }> {
  const steps: SagaStep[] = [
    {
      name: 'mark_quote_rejected',
      execute: async (ctx) => {
        return { quoteId: ctx.quoteId, status: 'rejected', rejectedAt: new Date().toISOString() };
      },
      compensate: async (ctx, result) => {
        return { quoteId: ctx.quoteId, status: 'sent' };
      },
    },
    {
      name: 'update_opportunity',
      execute: async (ctx) => {
        if (ctx.opportunityId) {
          return { opportunityId: ctx.opportunityId, stage: 'lost' };
        }
        return { skipped: true };
      },
      compensate: async (ctx, result) => {
        return { opportunityId: ctx.opportunityId, stage: 'proposal' };
      },
    },
    {
      name: 'log_feedback',
      execute: async (ctx) => {
        return { feedbackLogged: true, reason: ctx.rejectionReason };
      },
    },
    {
      name: 'trigger_followup',
      execute: async (ctx) => {
        return { followupScheduled: true };
      },
    },
  ];

  return await executeSaga(accountId, 'quote_rejected', steps, {
    quoteId,
    rejectionReason,
    opportunityId,
  });
}
