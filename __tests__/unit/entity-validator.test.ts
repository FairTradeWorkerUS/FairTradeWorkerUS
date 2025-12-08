// Tests - Unit: Entity Validator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { EntityValidator } from '@/lib/data-validation/entity-validator';

describe('Entity Validator', () => {
  const validator = new EntityValidator();

  it('should validate valid account', () => {
    const account = {
      type: 'COMMERCIAL',
      annualRevenue: 1000000,
    };

    const result = validator.validateAccount(account);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject invalid account type', () => {
    const account = {
      type: 'INVALID',
      annualRevenue: 1000000,
    };

    const result = validator.validateAccount(account);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Invalid account type');
  });

  it('should validate invoice with correct totals', () => {
    const invoice = {
      accountId: 'account-123',
      lineItems: [
        {
          unitPriceCents: 1000,
          quantity: 2,
          totalCents: 2000,
        },
      ],
      subtotalCents: 2000,
      taxCents: 200,
      totalCents: 2200,
    };

    const result = validator.validateInvoice(invoice);
    expect(result.valid).toBe(true);
  });

  it('should detect invoice total mismatch', () => {
    const invoice = {
      accountId: 'account-123',
      subtotalCents: 2000,
      taxCents: 200,
      totalCents: 2500, // Wrong!
    };

    const result = validator.validateInvoice(invoice);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('should detect line item total mismatch', () => {
    const invoice = {
      accountId: 'account-123',
      lineItems: [
        {
          unitPriceCents: 1000,
          quantity: 2,
          totalCents: 2500, // Wrong! Should be 2000
        },
      ],
    };

    const result = validator.validateInvoice(invoice);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
