// Enterprise CRM - Cache Manager
// v2.2.0-400K-CRUISE-CONTROL
// Unified cache management with TTL and invalidation

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  tags?: string[]; // Cache tags for invalidation
}

/**
 * Cache Manager
 * Provides unified caching interface
 */
export class CacheManager {
  private cache: Map<string, CacheEntry> = new Map();
  private tagIndex: Map<string, Set<string>> = new Map();

  /**
   * Get from cache
   */
  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check TTL
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.removeFromTags(key, entry.tags);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Set in cache
   */
  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    const expiresAt = options.ttl ? Date.now() + options.ttl * 1000 : undefined;

    const entry: CacheEntry = {
      key,
      value,
      expiresAt,
      tags: options.tags || [],
      createdAt: Date.now(),
    };

    this.cache.set(key, entry);

    // Index by tags
    if (entry.tags.length > 0) {
      for (const tag of entry.tags) {
        if (!this.tagIndex.has(tag)) {
          this.tagIndex.set(tag, new Set());
        }
        this.tagIndex.get(tag)!.add(key);
      }
    }
  }

  /**
   * Delete from cache
   */
  async delete(key: string): Promise<void> {
    const entry = this.cache.get(key);
    if (entry) {
      this.removeFromTags(key, entry.tags);
    }
    this.cache.delete(key);
  }

  /**
   * Invalidate by tag
   */
  async invalidateTag(tag: string): Promise<void> {
    const keys = this.tagIndex.get(tag);
    if (keys) {
      for (const key of keys) {
        await this.delete(key);
      }
      this.tagIndex.delete(tag);
    }
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    this.cache.clear();
    this.tagIndex.clear();
  }

  /**
   * Remove key from tag index
   */
  private removeFromTags(key: string, tags: string[]): void {
    for (const tag of tags) {
      const keys = this.tagIndex.get(tag);
      if (keys) {
        keys.delete(key);
        if (keys.size === 0) {
          this.tagIndex.delete(tag);
        }
      }
    }
  }
}

interface CacheEntry {
  key: string;
  value: any;
  expiresAt?: number;
  tags: string[];
  createdAt: number;
}
