// Enterprise CRM - Encoding Utils
// v2.2.0-400K-CRUISE-CONTROL
// Encoding and decoding utilities

/**
 * Encoding Utils
 * Utility functions for encoding and decoding
 */
export class EncodingUtils {
  /**
   * Encode string to Base64
   */
  static encodeBase64(str: string): string {
    if (typeof btoa !== 'undefined') {
      return btoa(str);
    }
    // Node.js fallback
    return Buffer.from(str, 'utf-8').toString('base64');
  }

  /**
   * Decode Base64 string
   */
  static decodeBase64(str: string): string {
    if (typeof atob !== 'undefined') {
      return atob(str);
    }
    // Node.js fallback
    return Buffer.from(str, 'base64').toString('utf-8');
  }

  /**
   * Encode string to hex
   */
  static encodeHex(str: string): string {
    let hex = '';
    for (let i = 0; i < str.length; i++) {
      const charCode = str.charCodeAt(i);
      hex += charCode.toString(16).padStart(2, '0');
    }
    return hex;
  }

  /**
   * Decode hex string
   */
  static decodeHex(hex: string): string {
    let str = '';
    for (let i = 0; i < hex.length; i += 2) {
      str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    }
    return str;
  }

  /**
   * URL encode
   */
  static urlEncode(str: string): string {
    return encodeURIComponent(str);
  }

  /**
   * URL decode
   */
  static urlDecode(str: string): string {
    return decodeURIComponent(str);
  }

  /**
   * HTML encode
   */
  static htmlEncode(str: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return str.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * HTML decode
   */
  static htmlDecode(str: string): string {
    const map: Record<string, string> = {
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&#39;': "'",
    };
    return str.replace(/&(amp|lt|gt|quot|#39);/g, m => map[m]);
  }

  /**
   * Encode to UTF-8 bytes
   */
  static toUTF8Bytes(str: string): Uint8Array {
    const encoder = new TextEncoder();
    return encoder.encode(str);
  }

  /**
   * Decode from UTF-8 bytes
   */
  static fromUTF8Bytes(bytes: Uint8Array): string {
    const decoder = new TextDecoder();
    return decoder.decode(bytes);
  }
}
