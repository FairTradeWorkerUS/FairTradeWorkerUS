// Tests - Unit: Memoize
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi } from 'vitest';
import { Memoize } from '@/lib/memoization/memoize';

describe('Memoize', () => {
  it('should cache function results', () => {
    const fn = vi.fn((x: number) => x * 2);
    const memoized = Memoize.memoize(fn);

    expect(memoized(5)).toBe(10);
    expect(memoized(5)).toBe(10);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should respect TTL', async () => {
    const fn = vi.fn((x: number) => x * 2);
    const memoized = Memoize.memoize(fn, { ttl: 100 });

    expect(memoized(5)).toBe(10);
    expect(memoized(5)).toBe(10);
    expect(fn).toHaveBeenCalledTimes(1);

    await new Promise(resolve => setTimeout(resolve, 150));

    expect(memoized(5)).toBe(10);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should memoize async functions', async () => {
    const fn = vi.fn(async (x: number) => x * 2);
    const memoized = Memoize.memoizeAsync(fn);

    const result1 = await memoized(5);
    const result2 = await memoized(5);

    expect(result1).toBe(10);
    expect(result2).toBe(10);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
