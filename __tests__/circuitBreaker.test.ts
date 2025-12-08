// Unit Tests for Circuit Breaker
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CircuitBreaker } from '@/lib/circuitBreaker';

describe('CircuitBreaker', () => {
  let breaker: CircuitBreaker;

  beforeEach(() => {
    breaker = new CircuitBreaker('test-breaker', {
      failureThreshold: 3,
      successThreshold: 2,
      timeout: 1000,
      resetTimeout: 5000,
    });
  });

  it('should execute function when circuit is closed', async () => {
    const fn = vi.fn().mockResolvedValue('success');
    const result = await breaker.execute(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(breaker.getState()).toBe('closed');
  });

  it('should open circuit after threshold failures', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fail'));

    // Trigger failures up to threshold
    for (let i = 0; i < 3; i++) {
      try {
        await breaker.execute(fn);
      } catch (error) {
        // Expected
      }
    }

    expect(breaker.getState()).toBe('open');

    // Next call should throw immediately
    await expect(breaker.execute(fn)).rejects.toThrow('Circuit breaker "test-breaker" is OPEN');
  });

  it('should transition to half-open after timeout', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fail'));

    // Open circuit
    for (let i = 0; i < 3; i++) {
      try {
        await breaker.execute(fn);
      } catch (error) {
        // Expected
      }
    }

    expect(breaker.getState()).toBe('open');

    // Wait for timeout
    await new Promise(resolve => setTimeout(resolve, 1100));

    // Should transition to half-open
    const successFn = vi.fn().mockResolvedValue('success');
    const result = await breaker.execute(successFn);

    expect(result).toBe('success');
  });

  it('should close circuit after success threshold in half-open', async () => {
    const failFn = vi.fn().mockRejectedValue(new Error('fail'));
    const successFn = vi.fn().mockResolvedValue('success');

    // Open circuit
    for (let i = 0; i < 3; i++) {
      try {
        await breaker.execute(failFn);
      } catch (error) {
        // Expected
      }
    }

    // Wait for timeout
    await new Promise(resolve => setTimeout(resolve, 1100));

    // Succeed twice to close
    await breaker.execute(successFn);
    await breaker.execute(successFn);

    expect(breaker.getState()).toBe('closed');
  });

  it('should reset failure count after reset timeout', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('fail'));

    // Trigger 2 failures
    for (let i = 0; i < 2; i++) {
      try {
        await breaker.execute(fn);
      } catch (error) {
        // Expected
      }
    }

    // Wait for reset timeout
    await new Promise(resolve => setTimeout(resolve, 5100));

    // Should be able to fail again without opening (count reset)
    try {
      await breaker.execute(fn);
    } catch (error) {
      // Expected
    }

    expect(breaker.getState()).toBe('closed'); // Not open yet
  });
});
