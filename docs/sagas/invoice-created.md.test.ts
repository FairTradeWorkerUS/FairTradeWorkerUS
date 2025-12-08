// Executable Documentation Test - Invoice Created Saga
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { executeInvoiceCreatedSaga } from '@/enterprise/crm/sagas/generated/invoice-created-saga';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Invoice Created Saga Documentation', () => {
  const docPath = join(__dirname, 'invoice-created.md');
  const doc = readFileSync(docPath, 'utf-8');

  it('should have all documented steps', () => {
    expect(executeInvoiceCreatedSaga).toBeDefined();
    expect(doc).toContain('validate_invoice_data');
    expect(doc).toContain('calculate_tax');
    expect(doc).toContain('create_invoice_record');
  });

  it('should document compensation', () => {
    expect(doc).toContain('Compensation');
  });

  it('should document idempotency', () => {
    expect(doc).toContain('Idempotency');
  });
});
