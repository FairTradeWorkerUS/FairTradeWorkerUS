// Tests - Unit: Debouncer
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Debouncer } from '@/lib/debounce/debouncer';

describe('Debouncer', () => {
  let debouncer: Debouncer;

  beforeEach(() => {
    debouncer = new Debouncer();
    vi.useFakeTimers();
  });

  it('should debounce function calls', () => {
    const func = vi.fn();
    const debounced = debouncer.debounce(func, 100);

    debounced();
    debounced();
    debounced();

    expect(func).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);

    expect(func).toHaveBeenCalledTimes(1);
  });

  it('should throttle function calls', () => {
    const func = vi.fn();
    const throttled = debouncer.throttle(func, 100);

    throttled();
    throttled();
    throttled();

    expect(func).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    expect(func).toHaveBeenCalledTimes(2);
  });

  it('should debounce with leading edge', () => {
    const func = vi.fn();
    const debounced = debouncer.debounceLeading(func, 100);

    debounced();
    expect(func).toHaveBeenCalledTimes(1);

    debounced();
    debounced();
    expect(func).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    debounced();
    expect(func).toHaveBeenCalledTimes(2);
  });
});
