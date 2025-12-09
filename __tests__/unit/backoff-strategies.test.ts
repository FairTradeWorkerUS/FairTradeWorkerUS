// Tests - Unit: Backoff Strategies
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { BackoffStrategies } from '@/lib/backoff/backoff-strategies';

describe('Backoff Strategies', () => {
  it('should calculate linear backoff', () => {
    const delay1 = BackoffStrategies.calculate(1, { strategy: 'linear', initialDelay: 1000 });
    const delay2 = BackoffStrategies.calculate(2, { strategy: 'linear', initialDelay: 1000 });

    expect(delay2).toBeGreaterThan(delay1);
    expect(delay1).toBeCloseTo(1000, -2);
    expect(delay2).toBeCloseTo(2000, -2);
  });

  it('should calculate exponential backoff', () => {
    const delay1 = BackoffStrategies.calculate(1, { strategy: 'exponential', initialDelay: 1000 });
    const delay2 = BackoffStrategies.calculate(2, { strategy: 'exponential', initialDelay: 1000 });
    const delay3 = BackoffStrategies.calculate(3, { strategy: 'exponential', initialDelay: 1000 });

    expect(delay2).toBeGreaterThan(delay1);
    expect(delay3).toBeGreaterThan(delay2);
  });

  it('should respect max delay', () => {
    const delay = BackoffStrategies.calculate(100, {
      strategy: 'exponential',
      initialDelay: 1000,
      maxDelay: 5000,
    });

    expect(delay).toBeLessThanOrEqual(5000);
  });

  it('should create backoff iterator', () => {
    const iterator = BackoffStrategies.create(5, { strategy: 'fixed', initialDelay: 1000 });
    const delays = Array.from(iterator);

    expect(delays).toHaveLength(5);
    expect(delays.every(d => d >= 0)).toBe(true);
  });
});
