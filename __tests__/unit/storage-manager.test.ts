// Tests - Unit: Storage Manager
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { StorageManager } from '@/lib/storage/storage-manager';

describe('Storage Manager', () => {
  let storage: StorageManager;

  beforeEach(() => {
    storage = new StorageManager();
    storage.clear();
  });

  it('should set and get values', () => {
    storage.set('test', 'value', 'memory');
    expect(storage.get('test', 'memory')).toBe('value');
  });

  it('should handle TTL expiration', async () => {
    storage.set('test', 'value', 'memory', { ttl: 100 });
    expect(storage.get('test', 'memory')).toBe('value');

    await new Promise(resolve => setTimeout(resolve, 150));
    expect(storage.get('test', 'memory')).toBeNull();
  });

  it('should remove values', () => {
    storage.set('test', 'value', 'memory');
    storage.remove('test', 'memory');
    expect(storage.get('test', 'memory')).toBeNull();
  });

  it('should check if key exists', () => {
    storage.set('test', 'value', 'memory');
    expect(storage.has('test', 'memory')).toBe(true);
    expect(storage.has('nonexistent', 'memory')).toBe(false);
  });

  it('should get all keys', () => {
    storage.set('key1', 'value1', 'memory');
    storage.set('key2', 'value2', 'memory');
    const keys = storage.keys('memory');
    expect(keys).toContain('key1');
    expect(keys).toContain('key2');
  });
});
