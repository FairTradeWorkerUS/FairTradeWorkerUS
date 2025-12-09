// Enterprise CRM - Cache Strategies
// v2.2.0-400K-CRUISE-CONTROL
// Different caching strategies (LRU, FIFO, LFU)

export interface CacheEntry<T> {
  key: string;
  value: T;
  accessCount: number;
  lastAccessed: number;
  createdAt: number;
}

/**
 * Cache Strategies
 * Different caching algorithms
 */
export class CacheStrategies {
  /**
   * LRU (Least Recently Used) Cache
   */
  static createLRU<T>(maxSize: number = 100): Map<string, CacheEntry<T>> {
    const cache = new Map<string, CacheEntry<T>>();

    return new Proxy(cache, {
      get(target, prop) {
        if (prop === 'get') {
          return (key: string) => {
            const entry = target.get(key);
            if (entry) {
              entry.lastAccessed = Date.now();
              return entry.value;
            }
            return undefined;
          };
        }
        if (prop === 'set') {
          return (key: string, value: T) => {
            if (target.size >= maxSize && !target.has(key)) {
              // Remove least recently used
              let lruKey = '';
              let lruTime = Infinity;
              for (const [k, entry] of target.entries()) {
                if (entry.lastAccessed < lruTime) {
                  lruTime = entry.lastAccessed;
                  lruKey = k;
                }
              }
              target.delete(lruKey);
            }

            target.set(key, {
              key,
              value,
              accessCount: 0,
              lastAccessed: Date.now(),
              createdAt: Date.now(),
            });
          };
        }
        return (target as any)[prop];
      },
    }) as any;
  }

  /**
   * FIFO (First In First Out) Cache
   */
  static createFIFO<T>(maxSize: number = 100): Map<string, CacheEntry<T>> {
    const cache = new Map<string, CacheEntry<T>>();
    const order: string[] = [];

    return new Proxy(cache, {
      get(target, prop) {
        if (prop === 'set') {
          return (key: string, value: T) => {
            if (target.size >= maxSize && !target.has(key)) {
              const oldest = order.shift();
              if (oldest) {
                target.delete(oldest);
              }
            }

            if (!target.has(key)) {
              order.push(key);
            }

            target.set(key, {
              key,
              value,
              accessCount: 0,
              lastAccessed: Date.now(),
              createdAt: Date.now(),
            });
          };
        }
        return (target as any)[prop];
      },
    }) as any;
  }

  /**
   * LFU (Least Frequently Used) Cache
   */
  static createLFU<T>(maxSize: number = 100): Map<string, CacheEntry<T>> {
    const cache = new Map<string, CacheEntry<T>>();

    return new Proxy(cache, {
      get(target, prop) {
        if (prop === 'get') {
          return (key: string) => {
            const entry = target.get(key);
            if (entry) {
              entry.accessCount++;
              entry.lastAccessed = Date.now();
              return entry.value;
            }
            return undefined;
          };
        }
        if (prop === 'set') {
          return (key: string, value: T) => {
            if (target.size >= maxSize && !target.has(key)) {
              // Remove least frequently used
              let lfuKey = '';
              let lfuCount = Infinity;
              let lfuTime = Infinity;

              for (const [k, entry] of target.entries()) {
                if (entry.accessCount < lfuCount ||
                    (entry.accessCount === lfuCount && entry.lastAccessed < lfuTime)) {
                  lfuCount = entry.accessCount;
                  lfuTime = entry.lastAccessed;
                  lfuKey = k;
                }
              }
              target.delete(lfuKey);
            }

            target.set(key, {
              key,
              value,
              accessCount: 0,
              lastAccessed: Date.now(),
              createdAt: Date.now(),
            });
          };
        }
        return (target as any)[prop];
      },
    }) as any;
  }
}
