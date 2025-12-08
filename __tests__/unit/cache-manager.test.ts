// Tests - Unit: Cache Manager
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CacheManager } from '@/lib/caching/cache-manager';

describe('Cache Manager', () => {
  let cache: CacheManager;

  beforeEach(() => {
    cache = new CacheManager();
  });

  it('should store and retrieve values', async () => {
    await cache.set('key1', 'value1');
    const value = await cache.get<string>('key1');

    expect(value).toBe('value1');
  });

  it('should return null for missing keys', async () => {
    const value = await cache.get('missing');
    expect(value).toBeNull();
  });

  it('should respect TTL', async () => {
    await cache.set('key1', 'value1', { ttl: 1 }); // 1 second

    const value1 = await cache.get('key1');
    expect(value1).toBe('value1');

    // Wait for expiration
    await new Promise(resolve => setTimeout(resolve, 1100));

    const value2 = await cache.get('key1');
    expect(value2).toBeNull();
  });

  it('should invalidate by tag', async () => {
    await cache.set('key1', 'value1', { tags: ['tag1'] });
    await cache.set('key2', 'value2', { tags: ['tag1'] });
    await cache.set('key3', 'value3', { tags: ['tag2'] });

    await cache.invalidateTag('tag1');

    expect(await cache.get('key1')).toBeNull();
    expect(await cache.get('key2')).toBeNull();
    expect(await cache.get('key3')).toBe('value3');
  });

  it('should delete specific keys', async () => {
    await cache.set('key1', 'value1');
    await cache.set('key2', 'value2');

    await cache.delete('key1');

    expect(await cache.get('key1')).toBeNull();
    expect(await cache.get('key2')).toBe('value2');
  });
});
