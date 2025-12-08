// Tests - Unit: Retry Handler
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RetryHandler } from '@/lib/retry/retry-handler';

describe('Retry Handler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('should retry on failure', async () => {
    let attemptCount = 0;
    const fn = vi.fn().mockImplementation(async () => {
      attemptCount++;
      if (attemptCount < 3) {
        throw new Error('Failed');
      }
      return 'success';
    });

    const promise = RetryHandler.retry(fn, { maxAttempts: 3, initialDelay: 100 });
    await vi.advanceTimersByTimeAsync(300);
    const result = await promise;

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('should throw after max attempts', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('Failed'));

    const promise = RetryHandler.retry(fn, { maxAttempts: 2, initialDelay: 100 });
    await vi.advanceTimersByTimeAsync(200);

    await expect(promise).rejects.toThrow('Failed');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should respect retryable function', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('Permanent error'));

    const promise = RetryHandler.retry(fn, {
      maxAttempts: 3,
      retryable: (error) => error.message !== 'Permanent error',
    });

    await expect(promise).rejects.toThrow('Permanent error');
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
