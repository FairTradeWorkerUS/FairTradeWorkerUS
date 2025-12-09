// Tests - Unit: Promise Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi } from 'vitest';
import { PromiseUtils } from '@/lib/promise/promise-utils';

describe('Promise Utils', () => {
  it('should retry on failure', async () => {
    let attempts = 0;
    const fn = vi.fn().mockImplementation(async () => {
      attempts++;
      if (attempts < 3) {
        throw new Error('Failed');
      }
      return 'success';
    });

    const result = await PromiseUtils.retry(fn, { maxAttempts: 3 });
    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should timeout promise', async () => {
    const slowPromise = new Promise(resolve => {
      setTimeout(() => resolve('done'), 1000);
    });

    await expect(
      PromiseUtils.timeout(slowPromise, 100)
    ).rejects.toThrow();
  });

  it('should execute promises in sequence', async () => {
    const promises = [
      () => Promise.resolve(1),
      () => Promise.resolve(2),
      () => Promise.resolve(3),
    ];

    const results = await PromiseUtils.sequence(promises);
    expect(results).toEqual([1, 2, 3]);
  });

  it('should execute promises with concurrency limit', async () => {
    const promises = Array.from({ length: 10 }, (_, i) => () =>
      Promise.resolve(i)
    );

    const results = await PromiseUtils.pool(promises, 3);
    expect(results).toHaveLength(10);
  });

  it('should handle allSettled', async () => {
    const promises = [
      Promise.resolve('success'),
      Promise.reject('error'),
      Promise.resolve('success2'),
    ];

    const results = await PromiseUtils.allSettled(promises);
    expect(results).toHaveLength(3);
    expect(results[0].status).toBe('fulfilled');
    expect(results[1].status).toBe('rejected');
    expect(results[2].status).toBe('fulfilled');
  });
});
