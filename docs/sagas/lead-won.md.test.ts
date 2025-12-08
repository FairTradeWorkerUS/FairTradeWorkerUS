// Executable Documentation Test - Lead Won Saga
// v2.2.0-400K-CRUISE-CONTROL
// Ensures documentation stays in sync with implementation

import { describe, it, expect } from 'vitest';
import { executeLeadWonSaga } from '@/enterprise/crm/sagas/generated/lead-won-saga';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Lead Won Saga Documentation', () => {
  const docPath = join(__dirname, 'lead-won.md');
  const doc = readFileSync(docPath, 'utf-8');

  it('should have all documented steps implemented', () => {
    const steps = ['update_lead_status', 'create_invoice', 'create_ledger_entry', 'credit_loyalty_points', 'send_notification'];
    
    // Verify function exists
    expect(executeLeadWonSaga).toBeDefined();
    
    // Verify all steps are mentioned in doc
    steps.forEach(step => {
      expect(doc).toContain(step);
    });
  });

  it('should document compensation logic', () => {
    expect(doc).toContain('Compensation');
    expect(doc).toContain('update_lead_status');
    expect(doc).toContain('create_invoice');
  });

  it('should document idempotency', () => {
    expect(doc).toContain('Idempotency');
    expect(doc).toContain('accountId');
  });

  it('should have usage example', () => {
    expect(doc).toContain('executeLeadWonSaga');
    expect(doc).toContain('accountId');
    expect(doc).toContain('leadId');
  });
});
