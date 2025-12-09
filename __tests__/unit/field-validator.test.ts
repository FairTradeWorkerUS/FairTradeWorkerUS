// Tests - Unit: Field Validator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { FieldValidator } from '@/lib/validation/field-validator';

describe('Field Validator', () => {
  it('should validate email', () => {
    expect(FieldValidator.email('test@example.com').valid).toBe(true);
    expect(FieldValidator.email('invalid').valid).toBe(false);
  });

  it('should validate URL', () => {
    expect(FieldValidator.url('https://example.com').valid).toBe(true);
    expect(FieldValidator.url('not-a-url').valid).toBe(false);
  });

  it('should validate phone', () => {
    expect(FieldValidator.phone('1234567890').valid).toBe(true);
    expect(FieldValidator.phone('123-456-7890').valid).toBe(true);
    expect(FieldValidator.phone('abc').valid).toBe(false);
  });

  it('should validate required', () => {
    expect(FieldValidator.required('value').valid).toBe(true);
    expect(FieldValidator.required('').valid).toBe(false);
    expect(FieldValidator.required(null).valid).toBe(false);
  });

  it('should validate min length', () => {
    expect(FieldValidator.minLength('hello', 3).valid).toBe(true);
    expect(FieldValidator.minLength('hi', 3).valid).toBe(false);
  });

  it('should validate range', () => {
    expect(FieldValidator.range(5, 1, 10).valid).toBe(true);
    expect(FieldValidator.range(15, 1, 10).valid).toBe(false);
  });

  it('should validate pattern', () => {
    const result = FieldValidator.pattern(
      'ABC123',
      /^[A-Z]{3}\d{3}$/,
      'Must be 3 letters followed by 3 digits'
    );
    expect(result.valid).toBe(true);

    const invalid = FieldValidator.pattern(
      '123ABC',
      /^[A-Z]{3}\d{3}$/
    );
    expect(invalid.valid).toBe(false);
  });
});
