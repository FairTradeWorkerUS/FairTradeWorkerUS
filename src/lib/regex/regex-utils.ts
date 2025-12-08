// Enterprise CRM - Regex Utils
// v2.2.0-400K-CRUISE-CONTROL
// Common regex patterns and utilities

/**
 * Regex Utils
 * Common regex patterns for validation
 */
export class RegexUtils {
  /**
   * Email pattern
   */
  static readonly EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /**
   * Phone number pattern (US format)
   */
  static readonly PHONE_US = /^\+?1?[-.\s]?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})$/;

  /**
   * URL pattern
   */
  static readonly URL = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

  /**
   * UUID v4 pattern
   */
  static readonly UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  /**
   * Credit card pattern
   */
  static readonly CREDIT_CARD = /^[0-9]{13,19}$/;

  /**
   * Postal code pattern (US)
   */
  static readonly POSTAL_CODE_US = /^\d{5}(-\d{4})?$/;

  /**
   * Strong password pattern (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special)
   */
  static readonly STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  /**
   * Test pattern against string
   */
  static test(pattern: RegExp, value: string): boolean {
    return pattern.test(value);
  }

  /**
   * Match pattern and extract groups
   */
  static match(pattern: RegExp, value: string): RegExpMatchArray | null {
    return value.match(pattern);
  }

  /**
   * Validate email
   */
  static isValidEmail(email: string): boolean {
    return this.test(this.EMAIL, email);
  }

  /**
   * Validate phone number
   */
  static isValidPhone(phone: string): boolean {
    return this.test(this.PHONE_US, phone);
  }

  /**
   * Validate URL
   */
  static isValidURL(url: string): boolean {
    return this.test(this.URL, url);
  }

  /**
   * Validate UUID
   */
  static isValidUUID(uuid: string): boolean {
    return this.test(this.UUID_V4, uuid);
  }

  /**
   * Validate strong password
   */
  static isStrongPassword(password: string): boolean {
    return this.test(this.STRONG_PASSWORD, password);
  }
}
