// Tests - Unit: Cron Parser
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { CronParser } from '@/lib/scheduling/cron-parser';

describe('Cron Parser', () => {
  const parser = new CronParser();

  it('should parse valid cron expression', () => {
    const cron = parser.parse('0 0 * * *');

    expect(cron.minute).toBe('0');
    expect(cron.hour).toBe('0');
    expect(cron.dayOfMonth).toBe('*');
    expect(cron.month).toBe('*');
    expect(cron.dayOfWeek).toBe('*');
  });

  it('should validate valid cron expression', () => {
    const result = parser.validate('0 0 * * *');

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject invalid cron expression', () => {
    const result = parser.validate('60 25 * * *');

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('should validate ranges', () => {
    const result = parser.validate('0-30 9-17 * * 1-5');

    expect(result.valid).toBe(true);
  });

  it('should validate lists', () => {
    const result = parser.validate('0,15,30,45 * * * *');

    expect(result.valid).toBe(true);
  });

  it('should validate steps', () => {
    const result = parser.validate('*/5 * * * *');

    expect(result.valid).toBe(true);
  });

  it('should get next execution time', () => {
    const cron = parser.parse('0 0 * * *');
    const fromDate = new Date('2024-01-01T12:00:00Z');
    const next = parser.getNextExecution(cron, fromDate);

    expect(next).toBeInstanceOf(Date);
    expect(next.getTime()).toBeGreaterThan(fromDate.getTime());
  });
});
