// Tests - Unit: Number Formatter
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { NumberFormatter } from '@/lib/format/number-formatter';

describe('Number Formatter', () => {
  it('should format number', () => {
    const formatted = NumberFormatter.format(1234.56);
    expect(formatted).toBeDefined();
  });

  it('should format currency', () => {
    const formatted = NumberFormatter.currency(1234.56, 'USD');
    expect(formatted).toContain('$');
    expect(formatted).toContain('1,234.56');
  });

  it('should format percentage', () => {
    const formatted = NumberFormatter.percentage(75.5, 1);
    expect(formatted).toContain('%');
  });

  it('should format compact notation', () => {
    const formatted = NumberFormatter.compact(1000000);
    expect(formatted).toMatch(/[KM]/i);
  });

  it('should format bytes', () => {
    expect(NumberFormatter.bytes(1024)).toBe('1 KB');
    expect(NumberFormatter.bytes(1048576)).toBe('1 MB');
    expect(NumberFormatter.bytes(0)).toBe('0 Bytes');
  });

  it('should format thousands', () => {
    const formatted = NumberFormatter.thousands(1234567);
    expect(formatted).toContain(',');
  });
});
