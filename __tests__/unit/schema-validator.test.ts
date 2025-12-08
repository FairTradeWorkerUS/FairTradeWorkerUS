// Tests - Unit: Schema Validator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { SchemaValidator } from '@/lib/validation/schema-validator';

describe('Schema Validator', () => {
  const validator = new SchemaValidator();

  it('should validate required fields', () => {
    validator.registerSchema('user', {
      type: 'object',
      required: ['name', 'email'],
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
      },
    });

    const result = validator.validate('user', { name: 'John' });

    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.code === 'REQUIRED_MISSING')).toBe(true);
  });

  it('should validate type', () => {
    validator.registerSchema('user', {
      type: 'object',
      properties: {
        age: { type: 'number' },
      },
    });

    const result = validator.validate('user', { age: '30' });

    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.code === 'TYPE_MISMATCH')).toBe(true);
  });

  it('should validate enum', () => {
    validator.registerSchema('status', {
      type: 'string',
      enum: ['active', 'inactive'],
    });

    const validResult = validator.validate('status', 'active');
    expect(validResult.valid).toBe(true);

    const invalidResult = validator.validate('status', 'pending');
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors.some(e => e.code === 'ENUM_MISMATCH')).toBe(true);
  });

  it('should validate minimum/maximum', () => {
    validator.registerSchema('age', {
      type: 'number',
      minimum: 0,
      maximum: 120,
    });

    const validResult = validator.validate('age', 30);
    expect(validResult.valid).toBe(true);

    const invalidResult = validator.validate('age', 150);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors.some(e => e.code === 'MAXIMUM_VIOLATION')).toBe(true);
  });
});
