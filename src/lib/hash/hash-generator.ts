// Enterprise CRM - Hash Generator
// v2.2.0-400K-CRUISE-CONTROL
// Hash generation utilities

/**
 * Hash Generator
 * Utility functions for generating hashes
 */
export class HashGenerator {
  /**
   * Generate simple hash from string
   */
  static simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash;
  }

  /**
   * Generate hash code (Java-style)
   */
  static hashCode(str: string): number {
    return this.simpleHash(str);
  }

  /**
   * Generate SHA-256 hash (requires Web Crypto API)
   */
  static async sha256(message: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Generate MD5-like hash (not cryptographically secure)
   */
  static md5like(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  /**
   * Generate random hash
   */
  static randomHash(length: number = 16): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Generate hash from object
   */
  static objectHash(obj: any): number {
    return this.simpleHash(JSON.stringify(obj));
  }

  /**
   * Generate consistent hash for load balancing
   */
  static consistentHash(key: string, buckets: number): number {
    const hash = this.simpleHash(key);
    return Math.abs(hash) % buckets;
  }
}
