// Tests - Unit: Delay Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DelayUtils } from '@/lib/delay/delay-utils';

describe('Delay Utils', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should sleep for specified time', async () => {
    const sleepPromise = DelayUtils.sleep(1000);
    vi.advanceTimersByTime(1000);
    await sleepPromise;
    // Test passes if no error thrown
    expect(true).toBe(true);
  });

  it('should debounce function', () => {
    const fn = vi.fn();
    const debounced = DelayUtils.debounce(fn, 100);

    debounced();
    debounced();
    debounced();

    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should throttle function', () => {
    const fn = vi.fn();
    const throttled = DelayUtils.throttle(fn, 100);

    throttled();
    throttled();
    throttled();

    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should create clearable interval', () => {
    const fn = vi.fn();
    const interval = DelayUtils.interval(fn, 100);

    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(2);

    interval.clear();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(2); // No more calls after clear
  });

  it('should create clearable timeout', () => {
    const fn = vi.fn();
    const timeout = DelayUtils.timeout(fn, 100);

    timeout.clear();
    vi.advanceTimersByTime(100);

    expect(fn).not.toHaveBeenCalled();
  });
});
