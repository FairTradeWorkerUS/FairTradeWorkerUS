// Enterprise CRM - Promise Utils
// v2.2.0-400K-CRUISE-CONTROL
// Promise manipulation utilities

export interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  backoff?: 'linear' | 'exponential';
  onRetry?: (error: any, attempt: number) => void;
}

/**
 * Promise Utils
 * Utility functions for working with promises
 */
export class PromiseUtils {
  /**
   * Retry promise with backoff
   */
  static async retry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const {
      maxAttempts = 3,
      delay = 1000,
      backoff = 'exponential',
      onRetry,
    } = options;

    let lastError: any;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;

        if (onRetry) {
          onRetry(error, attempt);
        }

        if (attempt < maxAttempts) {
          const backoffDelay = backoff === 'exponential'
            ? delay * Math.pow(2, attempt - 1)
            : delay * attempt;

          await this.sleep(backoffDelay);
        }
      }
    }

    throw lastError;
  }

  /**
   * Sleep for specified milliseconds
   */
  static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Timeout wrapper for promises
   */
  static timeout<T>(
    promise: Promise<T>,
    ms: number,
    timeoutError?: Error
  ): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        setTimeout(() => {
          reject(timeoutError || new Error(`Promise timeout after ${ms}ms`));
        }, ms);
      }),
    ]);
  }

  /**
   * Execute promises in sequence
   */
  static async sequence<T>(
    promises: Array<() => Promise<T>>
  ): Promise<T[]> {
    const results: T[] = [];
    for (const promiseFn of promises) {
      results.push(await promiseFn());
    }
    return results;
  }

  /**
   * Execute promises with concurrency limit
   */
  static async pool<T>(
    promises: Array<() => Promise<T>>,
    concurrency: number = 5
  ): Promise<T[]> {
    const results: T[] = [];
    const executing: Promise<void>[] = [];

    for (const promiseFn of promises) {
      const promise = promiseFn().then(result => {
        results.push(result);
      });

      executing.push(promise);

      if (executing.length >= concurrency) {
        await Promise.race(executing);
        executing.splice(executing.findIndex(p => p === promise), 1);
      }
    }

    await Promise.all(executing);
    return results;
  }

  /**
   * Debounce promise-returning function
   */
  static debounce<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    ms: number
  ): T {
    let timeoutId: NodeJS.Timeout | null = null;
    let lastPromise: Promise<any> | null = null;

    return ((...args: any[]) => {
      return new Promise((resolve, reject) => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(async () => {
          timeoutId = null;
          try {
            const result = await fn(...args);
            lastPromise = Promise.resolve(result);
            resolve(result);
          } catch (error) {
            lastPromise = Promise.reject(error);
            reject(error);
          }
        }, ms);

        // Return the last promise if still pending
        if (lastPromise) {
          lastPromise.then(resolve).catch(reject);
        }
      });
    }) as T;
  }

  /**
   * Create promise from callback
   */
  static fromCallback<T>(
    fn: (callback: (error: any, result?: T) => void) => void
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      fn((error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result as T);
        }
      });
    });
  }

  /**
   * Wait for all promises to settle
   */
  static allSettled<T>(
    promises: Promise<T>[]
  ): Promise<Array<{ status: 'fulfilled' | 'rejected'; value?: T; reason?: any }>> {
    return Promise.all(
      promises.map(p =>
        p
          .then(value => ({ status: 'fulfilled' as const, value }))
          .catch(reason => ({ status: 'rejected' as const, reason }))
      )
    );
  }
}
