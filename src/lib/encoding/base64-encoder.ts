// Enterprise CRM - Base64 Encoder
// v2.2.0-400K-CRUISE-CONTROL
// Base64 encoding/decoding utilities

/**
 * Base64 Encoder
 * Base64 encoding and decoding utilities
 */
export class Base64Encoder {
  /**
   * Encode string to base64
   */
  encode(str: string): string {
    if (typeof window !== 'undefined' && window.btoa) {
      return window.btoa(str);
    }
    // Node.js fallback
    return Buffer.from(str).toString('base64');
  }

  /**
   * Decode base64 to string
   */
  decode(base64: string): string {
    if (typeof window !== 'undefined' && window.atob) {
      return window.atob(base64);
    }
    // Node.js fallback
    return Buffer.from(base64, 'base64').toString();
  }

  /**
   * Encode object to base64 JSON
   */
  encodeObject(obj: any): string {
    const json = JSON.stringify(obj);
    return this.encode(json);
  }

  /**
   * Decode base64 JSON to object
   */
  decodeObject<T = any>(base64: string): T {
    const json = this.decode(base64);
    return JSON.parse(json) as T;
  }

  /**
   * Encode Uint8Array to base64
   */
  encodeBytes(bytes: Uint8Array): string {
    if (typeof window !== 'undefined') {
      let binary = '';
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return window.btoa(binary);
    }
    // Node.js fallback
    return Buffer.from(bytes).toString('base64');
  }

  /**
   * Decode base64 to Uint8Array
   */
  decodeBytes(base64: string): Uint8Array {
    if (typeof window !== 'undefined') {
      const binary = window.atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }
    // Node.js fallback
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }
}
