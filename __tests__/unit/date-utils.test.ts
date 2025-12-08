// Tests - Unit: Date Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { DateUtils } from '@/lib/date/date-utils';

describe('Date Utils', () => {
  const dateUtils = new DateUtils();

  it('should format date', () => {
    const date = new Date('2024-01-15T10:30:00');
    const formatted = dateUtils.format(date, 'YYYY-MM-DD');

    expect(formatted).toBe('2024-01-15');
  });

  it('should add days to date', () => {
    const date = new Date('2024-01-15');
    const newDate = dateUtils.addDays(date, 5);

    expect(newDate.getDate()).toBe(20);
  });

  it('should add months to date', () => {
    const date = new Date('2024-01-15');
    const newDate = dateUtils.addMonths(date, 2);

    expect(newDate.getMonth()).toBe(2); // March (0-indexed)
  });

  it('should get start of day', () => {
    const date = new Date('2024-01-15T10:30:45');
    const start = dateUtils.startOfDay(date);

    expect(start.getHours()).toBe(0);
    expect(start.getMinutes()).toBe(0);
    expect(start.getSeconds()).toBe(0);
  });

  it('should get end of day', () => {
    const date = new Date('2024-01-15T10:30:45');
    const end = dateUtils.endOfDay(date);

    expect(end.getHours()).toBe(23);
    expect(end.getMinutes()).toBe(59);
    expect(end.getSeconds()).toBe(59);
  });

  it('should calculate difference in days', () => {
    const date1 = new Date('2024-01-15');
    const date2 = new Date('2024-01-20');

    expect(dateUtils.diffInDays(date1, date2)).toBe(5);
  });

  it('should check if date is today', () => {
    const today = new Date();
    expect(dateUtils.isToday(today)).toBe(true);

    const yesterday = dateUtils.addDays(today, -1);
    expect(dateUtils.isToday(yesterday)).toBe(false);
  });
});
