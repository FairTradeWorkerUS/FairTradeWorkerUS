// Enterprise CRM - Cache Invalidator
// v2.2.0-400K-CRUISE-CONTROL
// Cache invalidation strategies

export type InvalidationStrategy = 'time' | 'tag' | 'manual' | 'dependency';

export interface CacheEntry<T = any> {
  key: string;
  value: T;
  tags?: string[];
  dependencies?: string[];
  expiresAt?: number;
}

export interface InvalidationRule {
  strategy: InvalidationStrategy;
  ttl?: number;
  tags?: string[];
  dependencies?: string[];
}

/**
 * Cache Invalidator
 * Utility for cache invalidation strategies
 */
export class CacheInvalidator {
  private entries: Map<string, CacheEntry> = new Map();
  private tagIndex: Map<string, Set<string>> = new Map();

  /**
   * Set cache entry
   */
  set<T>(key: string, value: T, rule: InvalidationRule): void {
    const entry: CacheEntry<T> = {
      key,
      value,
      tags: rule.tags,
      dependencies: rule.dependencies,
      expiresAt: rule.ttl ? Date.now() + rule.ttl : undefined,
    };

    this.entries.set(key, entry);

    // Update tag index
    if (rule.tags) {
      for (const tag of rule.tags) {
        if (!this.tagIndex.has(tag)) {
          this.tagIndex.set(tag, new Set());
        }
        this.tagIndex.get(tag)!.add(key);
      }
    }
  }

  /**
   * Get cache entry
   */
  get<T>(key: string): T | null {
    const entry = this.entries.get(key);
    if (!entry) return null;

    // Check expiration
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.entries.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Invalidate by key
   */
  invalidate(key: string): void {
    const entry = this.entries.get(key);
    if (entry) {
      // Remove from tag index
      if (entry.tags) {
        for (const tag of entry.tags) {
          this.tagIndex.get(tag)?.delete(key);
        }
      }
      this.entries.delete(key);
    }
  }

  /**
   * Invalidate by tag
   */
  invalidateByTag(tag: string): void {
    const keys = this.tagIndex.get(tag);
    if (keys) {
      for (const key of keys) {
        this.invalidate(key);
      }
      this.tagIndex.delete(tag);
    }
  }

  /**
   * Invalidate by dependency
   */
  invalidateByDependency(dependency: string): void {
    for (const [key, entry] of this.entries.entries()) {
      if (entry.dependencies?.includes(dependency)) {
        this.invalidate(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.entries.clear();
    this.tagIndex.clear();
  }

  /**
   * Clean expired entries
   */
  cleanExpired(): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.entries.entries()) {
      if (entry.expiresAt && entry.expiresAt < now) {
        this.invalidate(key);
        cleaned++;
      }
    }

    return cleaned;
  }
}
