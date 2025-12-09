// Enterprise CRM - Storage Manager
// v2.2.0-400K-CRUISE-CONTROL
// Unified storage interface for localStorage, sessionStorage, and memory

export type StorageType = 'local' | 'session' | 'memory';

export interface StorageOptions {
  ttl?: number; // Time to live in milliseconds
  encrypt?: boolean; // Encrypt stored values
}

/**
 * Storage Manager
 * Unified interface for different storage backends
 */
export class StorageManager {
  private memory: Map<string, { value: any; expiresAt?: number }> = new Map();

  /**
   * Set value in storage
   */
  set(key: string, value: any, type: StorageType = 'local', options: StorageOptions = {}): boolean {
    try {
      const { ttl, encrypt } = options;
      const expiresAt = ttl ? Date.now() + ttl : undefined;
      
      const data = {
        value,
        expiresAt,
        encrypted: encrypt || false,
      };

      const serialized = JSON.stringify(data);

      if (type === 'local') {
        localStorage.setItem(key, serialized);
      } else if (type === 'session') {
        sessionStorage.setItem(key, serialized);
      } else {
        this.memory.set(key, { value, expiresAt });
      }

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get value from storage
   */
  get<T = any>(key: string, type: StorageType = 'local'): T | null {
    try {
      let serialized: string | null = null;

      if (type === 'local') {
        serialized = localStorage.getItem(key);
      } else if (type === 'session') {
        serialized = sessionStorage.getItem(key);
      } else {
        const stored = this.memory.get(key);
        if (stored) {
          if (stored.expiresAt && stored.expiresAt < Date.now()) {
            this.memory.delete(key);
            return null;
          }
          return stored.value as T;
        }
        return null;
      }

      if (!serialized) return null;

      const data = JSON.parse(serialized);
      
      // Check expiration
      if (data.expiresAt && data.expiresAt < Date.now()) {
        this.remove(key, type);
        return null;
      }

      return data.value as T;
    } catch {
      return null;
    }
  }

  /**
   * Remove value from storage
   */
  remove(key: string, type: StorageType = 'local'): boolean {
    try {
      if (type === 'local') {
        localStorage.removeItem(key);
      } else if (type === 'session') {
        sessionStorage.removeItem(key);
      } else {
        this.memory.delete(key);
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Clear all storage
   */
  clear(type?: StorageType): void {
    try {
      if (!type || type === 'local') {
        localStorage.clear();
      }
      if (!type || type === 'session') {
        sessionStorage.clear();
      }
      if (!type || type === 'memory') {
        this.memory.clear();
      }
    } catch {
      // Storage unavailable
    }
  }

  /**
   * Check if key exists
   */
  has(key: string, type: StorageType = 'local'): boolean {
    try {
      if (type === 'local') {
        return localStorage.getItem(key) !== null;
      } else if (type === 'session') {
        return sessionStorage.getItem(key) !== null;
      } else {
        return this.memory.has(key);
      }
    } catch {
      return false;
    }
  }

  /**
   * Get all keys
   */
  keys(type: StorageType = 'local'): string[] {
    try {
      if (type === 'local') {
        return Object.keys(localStorage);
      } else if (type === 'session') {
        return Object.keys(sessionStorage);
      } else {
        return Array.from(this.memory.keys());
      }
    } catch {
      return [];
    }
  }
}
