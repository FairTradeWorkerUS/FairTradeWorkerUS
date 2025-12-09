// Enterprise CRM - Token Generator
// v2.2.0-400K-CRUISE-CONTROL
// Token generation utilities

export interface TokenOptions {
  length?: number;
  charset?: string;
  prefix?: string;
  suffix?: string;
}

/**
 * Token Generator
 * Utility functions for generating tokens
 */
export class TokenGenerator {
  /**
   * Generate random token
   */
  static random(options: TokenOptions = {}): string {
    const {
      length = 32,
      charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
      prefix = '',
      suffix = '',
    } = options;

    let token = prefix;

    for (let i = 0; i < length; i++) {
      token += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    token += suffix;

    return token;
  }

  /**
   * Generate alphanumeric token
   */
  static alphanumeric(length: number = 32): string {
    return this.random({ length, charset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' });
  }

  /**
   * Generate numeric token
   */
  static numeric(length: number = 6): string {
    return this.random({ length, charset: '0123456789' });
  }

  /**
   * Generate hex token
   */
  static hex(length: number = 32): string {
    return this.random({ length, charset: '0123456789abcdef' });
  }

  /**
   * Generate UUID v4
   */
  static uuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Generate short ID
   */
  static shortId(): string {
    return Math.random().toString(36).substring(2, 9);
  }

  /**
   * Generate API key
   */
  static apiKey(prefix: string = 'ftw'): string {
    return this.random({
      length: 32,
      prefix: `${prefix}_`,
      charset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
    });
  }

  /**
   * Generate session token
   */
  static sessionToken(): string {
    return this.random({
      length: 64,
      charset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
    });
  }
}
