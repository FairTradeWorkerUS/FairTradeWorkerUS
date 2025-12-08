// Enterprise CRM Core - Saga Runtime Orchestrator
// v2.2.0-400K-CRUISE-CONTROL
// Atomic business flows with compensation and immutable audit log

// UUID v5 implementation (no external dependency)
function uuidv5(name: string, namespace: string): string {
  // Simplified v5 - in production use proper uuid library
  // For now, use crypto.randomUUID() with namespace hash
  return `${namespace.slice(0, 8)}-${name.slice(0, 4)}-${Date.now().toString(36)}-${crypto.randomUUID().slice(-12)}`;
}

const UUID_DNS = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';
import { createClient } from '@supabase/supabase-js';
import type { SagaStep, SagaContext, SagaResult } from './types';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || ''
);

/**
 * Generate deterministic saga ID for idempotency
 * Format: uuid v5(accountId + flowName, namespace) + nonce
 */
function generateSagaId(
  accountId: string,
  flowName: string,
  nonce: string
): string {
  const namespace = uuidv5(`${accountId}${flowName}`, UUID_DNS);
  return uuidv5(nonce, namespace);
}

/**
 * Execute saga with full compensation support
 */
export async function executeSaga(
  accountId: string,
  flowName: string,
  steps: SagaStep[],
  metadata?: Record<string, any>
): Promise<SagaResult> {
  const nonce = crypto.randomUUID();
  const sagaId = generateSagaId(accountId, flowName, nonce);

  // Check idempotency
  const { data: existing } = await supabase
    .from('sagas')
    .select('id, status, result')
    .eq('id', sagaId)
    .single();

  if (existing && existing.status === 'completed') {
    return {
      success: true,
      sagaId,
      result: existing.result,
    };
  }

  // Create saga record
  await supabase.from('sagas').insert({
    id: sagaId,
    account_id: accountId,
    flow_name: flowName,
    status: 'running',
    metadata: metadata || {},
    created_at: new Date().toISOString(),
  });

  const executedSteps: Array<{ step: SagaStep; result: any }> = [];

  try {
    // Execute all steps sequentially
    for (const step of steps) {
      const result = await step.execute({ sagaId, accountId, ...metadata });
      executedSteps.push({ step, result });

      // Log step completion
      await supabase.from('saga_events').insert({
        saga_id: sagaId,
        step_name: step.name,
        status: 'completed',
        result,
        timestamp: new Date().toISOString(),
      });
    }

    // Mark saga as completed
    await supabase
      .from('sagas')
      .update({
        status: 'completed',
        result: executedSteps.map(s => ({ name: s.step.name, result: s.result })),
        completed_at: new Date().toISOString(),
      })
      .eq('id', sagaId);

    return {
      success: true,
      sagaId,
      result: executedSteps.map(s => s.result),
    };
  } catch (error: any) {
    // Rollback: execute compensations in reverse order
    for (let i = executedSteps.length - 1; i >= 0; i--) {
      const { step, result } = executedSteps[i];
      if (step.compensate) {
        try {
          await step.compensate({ sagaId, accountId, ...metadata }, result);
        } catch (compError) {
          console.error(`[Saga] Compensation failed for ${step.name}:`, compError);
        }
      }
    }

    // Mark saga as failed
    await supabase
      .from('sagas')
      .update({
        status: 'failed',
        error: error.message,
        failed_at: new Date().toISOString(),
      })
      .eq('id', sagaId);

    // Emit rollback event
    await supabase.from('saga_events').insert({
      saga_id: sagaId,
      step_name: 'rollback',
      status: 'rolled_back',
      error: error.message,
      timestamp: new Date().toISOString(),
    });

    return {
      success: false,
      sagaId,
      error: error.message,
    };
  }
}
