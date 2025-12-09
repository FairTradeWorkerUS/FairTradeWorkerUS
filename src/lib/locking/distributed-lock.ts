// Enterprise CRM - Distributed Lock
// v2.2.0-400K-CRUISE-CONTROL
// Distributed locking mechanism

export interface LockOptions {
  ttl?: number; // Time to live in milliseconds
  timeout?: number; // Timeout to acquire lock
}

/**
 * Distributed Lock
 * Distributed locking for concurrent operations
 */
export class DistributedLock {
  private locks: Map<string, { expiresAt: number; holder: string }> = new Map();

  /**
   * Acquire lock
   */
  async acquire(key: string, options: LockOptions = {}): Promise<boolean> {
    const { ttl = 30000, timeout = 10000 } = options;
    const holder = crypto.randomUUID();
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const existing = this.locks.get(key);

      if (!existing || existing.expiresAt < Date.now()) {
        // Lock available or expired
        this.locks.set(key, {
          expiresAt: Date.now() + ttl,
          holder,
        });
        return true;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return false; // Timeout
  }

  /**
   * Release lock
   */
  release(key: string, holder: string): boolean {
    const lock = this.locks.get(key);
    if (lock && lock.holder === holder) {
      this.locks.delete(key);
      return true;
    }
    return false;
  }

  /**
   * Check if lock exists
   */
  isLocked(key: string): boolean {
    const lock = this.locks.get(key);
    if (!lock) return false;
    if (lock.expiresAt < Date.now()) {
      this.locks.delete(key);
      return false;
    }
    return true;
  }

  /**
   * Extend lock TTL
   */
  extend(key: string, holder: string, ttl: number): boolean {
    const lock = this.locks.get(key);
    if (lock && lock.holder === holder) {
      lock.expiresAt = Date.now() + ttl;
      return true;
    }
    return false;
  }

  /**
   * Clear expired locks
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, lock] of this.locks.entries()) {
      if (lock.expiresAt < now) {
        this.locks.delete(key);
      }
    }
  }
}
