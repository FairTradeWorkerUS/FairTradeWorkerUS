// Tests - Unit: Log Formatter
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { LogFormatter } from '@/lib/logger/log-formatter';

describe('Log Formatter', () => {
  const logEntry = {
    level: 'info' as const,
    message: 'Test message',
    timestamp: new Date('2024-01-15T10:00:00Z'),
    context: { userId: '123' },
  };

  it('should format log entry', () => {
    const formatted = LogFormatter.format(logEntry);
    expect(formatted).toContain('Test message');
    expect(formatted).toContain('INFO');
  });

  it('should format as JSON', () => {
    const json = LogFormatter.formatJSON(logEntry);
    const parsed = JSON.parse(json);
    expect(parsed.level).toBe('info');
    expect(parsed.message).toBe('Test message');
  });

  it('should format as CSV', () => {
    const csv = LogFormatter.formatCSV(logEntry);
    expect(csv).toContain('Test message');
    expect(csv).toContain('info');
  });

  it('should include error stack', () => {
    const errorEntry = {
      ...logEntry,
      error: new Error('Test error'),
    };
    const formatted = LogFormatter.format(errorEntry);
    expect(formatted).toContain('Test error');
  });
});
