// Tests - Unit: Time Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { TimeUtils } from '@/lib/time/time-utils';

describe('Time Utils', () => {
  it('should format duration', () => {
    expect(TimeUtils.formatDuration(5000)).toBe('5s');
    expect(TimeUtils.formatDuration(65000)).toBe('1m 5s');
    expect(TimeUtils.formatDuration(3665000)).toBe('1h 1m 5s');
  });

  it('should get relative time', () => {
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    expect(TimeUtils.getRelativeTime(fiveMinutesAgo)).toContain('minute');
    expect(TimeUtils.getRelativeTime(twoHoursAgo)).toContain('hour');
  });

  it('should check if date is within range', () => {
    const date = new Date('2024-01-15');
    const start = new Date('2024-01-01');
    const end = new Date('2024-01-31');

    expect(TimeUtils.isWithinRange(date, start, end)).toBe(true);
    expect(TimeUtils.isWithinRange(new Date('2024-02-01'), start, end)).toBe(false);
  });

  it('should calculate business days', () => {
    const start = new Date('2024-01-01'); // Monday
    const end = new Date('2024-01-05'); // Friday

    const businessDays = TimeUtils.getBusinessDays(start, end);
    expect(businessDays).toBe(5); // Mon-Fri
  });

  it('should add business days', () => {
    const start = new Date('2024-01-01'); // Monday
    const result = TimeUtils.addBusinessDays(start, 5);

    expect(result.getDay()).not.toBe(0); // Not Sunday
    expect(result.getDay()).not.toBe(6); // Not Saturday
  });
});
