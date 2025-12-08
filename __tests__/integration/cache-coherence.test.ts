// Tests - Integration: Cache Coherence
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { CacheManager } from '@/lib/caching/cache-manager';

describe('Cache Coherence Integration', () => {
  let cache: CacheManager;

  beforeEach(() => {
    cache = new CacheManager();
  });

  it('should maintain coherence across multiple operations', async () => {
    await cache.set('key1', 'value1', { tags: ['tag1'] });
    await cache.set('key2', 'value2', { tags: ['tag1'] });

    expect(await cache.get('key1')).toBe('value1');
    expect(await cache.get('key2')).toBe('value2');

    await cache.invalidateTag('tag1');

    expect(await cache.get('key1')).toBeNull();
    expect(await cache.get('key2')).toBeNull();
  });

  it('should handle concurrent invalidations', async () => {
    await cache.set('key1', 'value1', { tags: ['tag1', 'tag2'] });
    await cache.set('key2', 'value2', { tags: ['tag1'] });

    await Promise.all([
      cache.invalidateTag('tag1'),
      cache.invalidateTag('tag2'),
    ]);

    expect(await cache.get('key1')).toBeNull();
    expect(await cache.get('key2')).toBeNull();
  });

  it('should respect TTL across operations', async () => {
    await cache.set('key1', 'value1', { ttl: 1 });

    expect(await cache.get('key1')).toBe('value1');

    // Wait for expiration
    await new Promise(resolve => setTimeout(resolve, 1100));

    expect(await cache.get('key1')).toBeNull();
  });
});
