// Enterprise CRM - UUID Generator
// v2.2.0-400K-CRUISE-CONTROL
// UUID generation utilities

/**
 * UUID Generator
 * Generate various types of UUIDs
 */
export class UUIDGenerator {
  /**
   * Generate UUID v4 (random)
   */
  v4(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Generate short ID (base62, 8 characters)
   */
  shortId(): string {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
  }

  /**
   * Generate numeric ID
   */
  numericId(length: number = 10): string {
    let result = '';
    for (let i = 0; i < length; i++) {
      result += Math.floor(Math.random() * 10).toString();
    }
    return result;
  }

  /**
   * Generate namespace-based UUID v5 (simplified)
   */
  v5(name: string, namespace: string): string {
    // Simplified v5 implementation - in production use crypto.createHash
    const combined = `${namespace}${name}`;
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      hash = ((hash << 5) - hash) + combined.charCodeAt(i);
      hash = hash & hash; // Convert to 32bit integer
    }

    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `xxxxxxxx-xxxx-5xxx-yxxx-${hex}xxxxxx`.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
