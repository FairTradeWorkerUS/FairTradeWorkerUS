// Tests - Unit: Form Validator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { FormValidator } from '@/lib/validation/form-validator';

describe('Form Validator', () => {
  let validator: FormValidator;

  beforeEach(() => {
    validator = new FormValidator();
  });

  it('should validate required fields', () => {
    validator.addField('name', [], true);

    const result = validator.validate({});

    expect(result.valid).toBe(false);
    expect(result.errors.name).toContain('name is required');
  });

  it('should validate field rules', () => {
    validator.addField('email', [
      {
        validate: (value) => typeof value === 'string' && value.includes('@'),
        message: 'Email must be valid',
      },
    ]);

    const result1 = validator.validate({ email: 'invalid' });
    expect(result1.valid).toBe(false);
    expect(result1.errors.email).toBeDefined();

    const result2 = validator.validate({ email: 'test@example.com' });
    expect(result2.valid).toBe(true);
  });

  it('should validate multiple rules', () => {
    validator.addField('age', [
      {
        validate: (value) => typeof value === 'number',
        message: 'Age must be a number',
      },
      {
        validate: (value) => value >= 18,
        message: 'Age must be at least 18',
      },
    ]);

    const result1 = validator.validate({ age: 17 });
    expect(result1.valid).toBe(false);
    expect(result1.errors.age).toHaveLength(1);

    const result2 = validator.validate({ age: 25 });
    expect(result2.valid).toBe(true);
  });

  it('should validate cross-field validation', () => {
    validator.addField('password', [
      {
        validate: (value) => typeof value === 'string' && value.length >= 8,
        message: 'Password must be at least 8 characters',
      },
    ]);

    validator.addField('confirmPassword', [
      {
        validate: (value, formData) => value === formData?.password,
        message: 'Passwords must match',
      },
    ]);

    const result = validator.validate({
      password: 'password123',
      confirmPassword: 'different',
    });

    expect(result.valid).toBe(false);
    expect(result.errors.confirmPassword).toBeDefined();
  });
});
