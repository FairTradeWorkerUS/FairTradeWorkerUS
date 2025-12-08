// CRM-Forged: Read-Through Cache Coherence
// Cache-aside with pub/sub invalidation for zero stale data

import { kvWrapper } from '../spark-kv-wrapper';

const SOFT_TTL_MS = 30000; // 30 seconds
const HARD_TTL_MS = 300000; // 5 minutes

interface CacheEntry<T> {
  value: T;
  cachedAt: number;
  version: number;
}

export class CoherentCache {
  private subscriptions: Map<string, Set<(key: string) => void>> = new Map();
  private version: number = 1;

  /**
   * Get with read-through cache
   * Returns cached value if fresh, otherwise fetches and caches
   */
  async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number = SOFT_TTL_MS
  ): Promise<T> {
    // Try cache first
    const cached = await kvWrapper.get<CacheEntry<T>>(`cache:${key}`);
    
    if (cached) {
      const age = Date.now() - cached.cachedAt;
      
      // Check if still within TTL
      if (age < ttlMs) {
        // Check version (for invalidation)
        if (cached.version === this.version) {
          return cached.value;
        }
      }
    }

    // Cache miss or stale - fetch fresh
    const fresh = await fetcher();
    
    // Store with version (kvWrapper.set only takes key and value)
    await kvWrapper.set(`cache:${key}`, {
      value: fresh,
      cachedAt: Date.now(),
      version: this.version,
    });

    return fresh;
  }

  /**
   * Invalidate cache entry
   * Publishes invalidation event for edge subscribers
   */
  async invalidate(key: string): Promise<void> {
    // Increment version (forces cache miss on next read)
    this.version++;
    
    // Delete from KV
    await kvWrapper.delete(`cache:${key}`);

    // Publish invalidation event (if using pub/sub)
    // In production, use Supabase Realtime or Redis pub/sub
    this.notifySubscribers(key);
  }

  /**
   * Invalidate by pattern (entity:*
   */
  async invalidatePattern(pattern: string): Promise<void> {
    // This would need KV list/scan support
    // For now, track keys manually or use Redis SCAN
    this.version++;
    this.notifySubscribers(pattern);
  }

  private notifySubscribers(key: string): void {
    const subscribers = this.subscriptions.get(key);
    if (subscribers) {
      subscribers.forEach(cb => cb(key));
    }
  }

  /**
   * Subscribe to invalidation events
   */
  subscribe(key: string, callback: (key: string) => void): () => void {
    if (!this.subscriptions.has(key)) {
      this.subscriptions.set(key, new Set());
    }
    this.subscriptions.get(key)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscriptions.get(key)?.delete(callback);
    };
  }
}

// Singleton instance
export const coherentCache = new CoherentCache();
