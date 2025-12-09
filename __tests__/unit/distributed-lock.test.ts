// Tests - Unit: Distributed Lock
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { DistributedLock } from '@/lib/locking/distributed-lock';

describe('Distributed Lock', () => {
  let lock: DistributedLock;

  beforeEach(() => {
    lock = new DistributedLock();
  });

  it('should acquire and release lock', async () => {
    const acquired = await lock.acquire('test-key');
    expect(acquired).toBe(true);
    expect(lock.isLocked('test-key')).toBe(true);

    const holder = (lock as any).locks.get('test-key').holder;
    const released = lock.release('test-key', holder);
    expect(released).toBe(true);
    expect(lock.isLocked('test-key')).toBe(false);
  });

  it('should prevent double acquisition', async () => {
    const acquired1 = await lock.acquire('test-key');
    expect(acquired1).toBe(true);

    const acquired2 = await lock.acquire('test-key', { timeout: 100 });
    expect(acquired2).toBe(false);
  });

  it('should expire locks', async () => {
    await lock.acquire('test-key', { ttl: 100 });
    expect(lock.isLocked('test-key')).toBe(true);

    await new Promise(resolve => setTimeout(resolve, 150));
    expect(lock.isLocked('test-key')).toBe(false);
  });

  it('should extend lock TTL', async () => {
    const acquired = await lock.acquire('test-key', { ttl: 100 });
    expect(acquired).toBe(true);

    const holder = (lock as any).locks.get('test-key').holder;
    const extended = lock.extend('test-key', holder, 200);
    expect(extended).toBe(true);
  });
});
