// Tests - Unit: Regex Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { RegexUtils } from '@/lib/regex/regex-utils';

describe('Regex Utils', () => {
  it('should validate email addresses', () => {
    expect(RegexUtils.isValidEmail('test@example.com')).toBe(true);
    expect(RegexUtils.isValidEmail('invalid.email')).toBe(false);
    expect(RegexUtils.isValidEmail('test@')).toBe(false);
  });

  it('should validate phone numbers', () => {
    expect(RegexUtils.isValidPhone('(555) 123-4567')).toBe(true);
    expect(RegexUtils.isValidPhone('555-123-4567')).toBe(true);
    expect(RegexUtils.isValidPhone('5551234567')).toBe(true);
    expect(RegexUtils.isValidPhone('invalid')).toBe(false);
  });

  it('should validate URLs', () => {
    expect(RegexUtils.isValidURL('https://example.com')).toBe(true);
    expect(RegexUtils.isValidURL('http://example.com/path')).toBe(true);
    expect(RegexUtils.isValidURL('not-a-url')).toBe(false);
  });

  it('should validate UUIDs', () => {
    expect(RegexUtils.isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(RegexUtils.isValidUUID('invalid-uuid')).toBe(false);
  });

  it('should validate strong passwords', () => {
    expect(RegexUtils.isStrongPassword('Password123!')).toBe(true);
    expect(RegexUtils.isStrongPassword('weak')).toBe(false);
    expect(RegexUtils.isStrongPassword('noSpecialChar123')).toBe(false);
  });
});
