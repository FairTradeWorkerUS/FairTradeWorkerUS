// Enterprise CRM - Hash Utilities
// v2.2.0-400K-CRUISE-CONTROL
// Cryptographic hashing utilities

/**
 * Hash Utilities
 * Provides hashing functions for data integrity
 */
export class HashUtils {
  /**
   * Hash string using SHA-256
   */
  async sha256(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Hash object (JSON stringified)
   */
  async hashObject(obj: any): Promise<string> {
    const json = JSON.stringify(obj);
    return this.sha256(json);
  }

  /**
   * Generate HMAC signature
   */
  async hmac(key: string, data: string): Promise<string> {
    const encoder = new TextEncoder();
    const keyBuffer = encoder.encode(key);
    const dataBuffer = encoder.encode(data);

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBuffer,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', cryptoKey, dataBuffer);
    const hashArray = Array.from(new Uint8Array(signature));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Verify HMAC signature
   */
  async verifyHmac(key: string, data: string, signature: string): Promise<boolean> {
    const computed = await this.hmac(key, data);
    return computed === signature;
  }

  /**
   * Generate random salt
   */
  generateSalt(length: number = 32): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
  }
}
