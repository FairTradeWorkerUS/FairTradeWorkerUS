// Tests - Unit: DateTime Formatter
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { DateTimeFormatter } from '@/lib/datetime/datetime-formatter';

describe('DateTime Formatter', () => {
  const date = new Date('2024-01-15T10:30:00Z');

  it('should format date', () => {
    const formatted = DateTimeFormatter.date(date);
    expect(formatted).toBeDefined();
    expect(formatted.length).toBeGreaterThan(0);
  });

  it('should format time', () => {
    const formatted = DateTimeFormatter.time(date);
    expect(formatted).toBeDefined();
  });

  it('should format date and time', () => {
    const formatted = DateTimeFormatter.dateTime(date);
    expect(formatted).toBeDefined();
  });

  it('should format relative time', () => {
    const now = new Date();
    const past = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago
    const formatted = DateTimeFormatter.relative(past);
    expect(formatted).toContain('hour');
  });

  it('should format ISO string', () => {
    const iso = DateTimeFormatter.iso(date);
    expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('should format Unix timestamp', () => {
    const unix = DateTimeFormatter.unix(date);
    expect(unix).toBeGreaterThan(0);
    expect(Number.isInteger(unix)).toBe(true);
  });
});
