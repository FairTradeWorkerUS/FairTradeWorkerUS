// Tests - Unit: Cache Invalidator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi } from 'vitest';
import { CacheInvalidator } from '@/lib/cache/cache-invalidator';

describe('Cache Invalidator', () => {
  it('should set and get cache entries', () => {
    const cache = new CacheInvalidator();

    cache.set('key1', 'value1', { strategy: 'time', ttl: 1000 });
    expect(cache.get('key1')).toBe('value1');
  });

  it('should invalidate by tag', () => {
    const cache = new CacheInvalidator();

    cache.set('key1', 'value1', { strategy: 'tag', tags: ['tag1'] });
    cache.set('key2', 'value2', { strategy: 'tag', tags: ['tag1', 'tag2'] });

    cache.invalidateByTag('tag1');
    expect(cache.get('key1')).toBeNull();
    expect(cache.get('key2')).toBeNull();
  });

  it('should invalidate by dependency', () => {
    const cache = new CacheInvalidator();

    cache.set('key1', 'value1', {
      strategy: 'dependency',
      dependencies: ['dep1'],
    });

    cache.invalidateByDependency('dep1');
    expect(cache.get('key1')).toBeNull();
  });

  it('should clean expired entries', () => {
    const cache = new CacheInvalidator();

    cache.set('key1', 'value1', { strategy: 'time', ttl: 100 });
    cache.set('key2', 'value2', { strategy: 'time', ttl: 1000 });

    // Wait for expiration
    return new Promise<void>(resolve => {
      setTimeout(() => {
        const cleaned = cache.cleanExpired();
        expect(cleaned).toBeGreaterThan(0);
        expect(cache.get('key1')).toBeNull();
        resolve();
      }, 150);
    });
  });
});
