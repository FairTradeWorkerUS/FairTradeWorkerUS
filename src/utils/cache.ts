// In-memory cache for API responses and computed values
// Optimized for <1ms response times

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  accessedAt: number;
}

class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  private maxSize: number;
  private defaultTTL: number;

  constructor(maxSize = 1000, defaultTTL = 5 * 60 * 1000) {
    this.maxSize = maxSize;
    this.defaultTTL = defaultTTL;
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    // Update access time for LRU
    entry.accessedAt = Date.now();
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttl?: number): void {
    // Remove oldest entries if at capacity
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }
    
    const expiresAt = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, {
      value,
      expiresAt,
      accessedAt: Date.now(),
    });
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  private evictLRU(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.accessedAt < oldestTime) {
        oldestTime = entry.accessedAt;
        oldestKey = key;
      }
    }
    
    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  // Get cache statistics
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Singleton cache instance
export const memoryCache = new MemoryCache(1000, 5 * 60 * 1000);

// Cached fetch wrapper
export async function cachedFetch<T>(
  url: string,
  options?: RequestInit,
  ttl: number = 5 * 60 * 1000
): Promise<T> {
  const cacheKey = `fetch:${url}:${JSON.stringify(options)}`;
  
  // Check cache first
  const cached = memoryCache.get<T>(cacheKey);
  if (cached !== null) {
    return cached;
  }
  
  // Fetch and cache
  const response = await fetch(url, options);
  const data = await response.json() as T;
  
  if (response.ok) {
    memoryCache.set(cacheKey, data, ttl);
  }
  
  return data;
}

// Cache computed values
export function cachedCompute<T>(
  key: string,
  computeFn: () => T,
  ttl?: number
): T {
  const cached = memoryCache.get<T>(key);
  if (cached !== null) {
    return cached;
  }
  
  const value = computeFn();
  memoryCache.set(key, value, ttl);
  return value;
}

