// Enterprise CRM - Memoization
// v2.2.0-400K-CRUISE-CONTROL
// Function memoization utilities

export interface MemoizeOptions {
  ttl?: number; // Time to live in milliseconds
  maxSize?: number; // Maximum cache size
  keyGenerator?: (...args: any[]) => string;
}

/**
 * Memoize
 * Memoization utilities for function caching
 */
export class Memoize {
  /**
   * Memoize function with caching
   */
  static memoize<T extends (...args: any[]) => any>(
    fn: T,
    options: MemoizeOptions = {}
  ): T {
    const cache = new Map<string, { value: any; expiresAt?: number }>();
    const {
      ttl,
      maxSize = 100,
      keyGenerator = (...args: any[]) => JSON.stringify(args),
    } = options;

    return ((...args: any[]) => {
      const key = keyGenerator(...args);

      // Check cache
      const cached = cache.get(key);
      if (cached) {
        if (cached.expiresAt && cached.expiresAt < Date.now()) {
          cache.delete(key);
        } else {
          return cached.value;
        }
      }

      // Execute function
      const result = fn(...args);

      // Store in cache
      if (cache.size >= maxSize) {
        // Remove oldest entry (simple FIFO)
        const firstKey = cache.keys().next().value;
        cache.delete(firstKey);
      }

      cache.set(key, {
        value: result,
        expiresAt: ttl ? Date.now() + ttl : undefined,
      });

      return result;
    }) as T;
  }

  /**
   * Clear memoization cache
   */
  static clearCache<T extends (...args: any[]) => any>(memoizedFn: T): void {
    // This would require storing cache reference
    // For now, this is a placeholder for cache management
  }

  /**
   * Memoize async function
   */
  static memoizeAsync<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    options: MemoizeOptions = {}
  ): T {
    const cache = new Map<string, Promise<any>>();
    const {
      ttl,
      maxSize = 100,
      keyGenerator = (...args: any[]) => JSON.stringify(args),
    } = options;

    return ((...args: any[]) => {
      const key = keyGenerator(...args);

      // Check cache
      const cached = cache.get(key);
      if (cached) {
        return cached;
      }

      // Execute function
      const promise = fn(...args).then(result => {
        // Remove from cache after TTL
        if (ttl) {
          setTimeout(() => {
            cache.delete(key);
          }, ttl);
        }
        return result;
      });

      // Store promise in cache
      if (cache.size >= maxSize) {
        const firstKey = cache.keys().next().value;
        cache.delete(firstKey);
      }

      cache.set(key, promise);
      return promise;
    }) as T;
  }
}
