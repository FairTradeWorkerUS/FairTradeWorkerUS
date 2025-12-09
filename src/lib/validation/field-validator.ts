// Enterprise CRM - Field Validator
// v2.2.0-400K-CRUISE-CONTROL
// Field-level validation utilities

export type ValidationRule<T = any> = (value: T) => boolean | string;
export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

/**
 * Field Validator
 * Utility for field-level validation
 */
export class FieldValidator {
  /**
   * Validate email
   */
  static email(value: string): ValidationResult {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return {
      valid: emailRegex.test(value),
      errors: emailRegex.test(value) ? [] : ['Invalid email format'],
    };
  }

  /**
   * Validate URL
   */
  static url(value: string): ValidationResult {
    try {
      new URL(value);
      return { valid: true, errors: [] };
    } catch {
      return { valid: false, errors: ['Invalid URL format'] };
    }
  }

  /**
   * Validate phone number (US format)
   */
  static phone(value: string): ValidationResult {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return {
      valid: phoneRegex.test(value),
      errors: phoneRegex.test(value) ? [] : ['Invalid phone number format'],
    };
  }

  /**
   * Validate required field
   */
  static required<T>(value: T): ValidationResult {
    const isEmpty =
      value === null ||
      value === undefined ||
      (typeof value === 'string' && value.trim() === '') ||
      (Array.isArray(value) && value.length === 0);

    return {
      valid: !isEmpty,
      errors: isEmpty ? ['This field is required'] : [],
    };
  }

  /**
   * Validate min length
   */
  static minLength(value: string, min: number): ValidationResult {
    return {
      valid: value.length >= min,
      errors:
        value.length >= min
          ? []
          : [`Must be at least ${min} characters long`],
    };
  }

  /**
   * Validate max length
   */
  static maxLength(value: string, max: number): ValidationResult {
    return {
      valid: value.length <= max,
      errors:
        value.length <= max
          ? []
          : [`Must be no more than ${max} characters long`],
    };
  }

  /**
   * Validate numeric range
   */
  static range(value: number, min: number, max: number): ValidationResult {
    return {
      valid: value >= min && value <= max,
      errors:
        value >= min && value <= max
          ? []
          : [`Must be between ${min} and ${max}`],
    };
  }

  /**
   * Validate pattern
   */
  static pattern(value: string, regex: RegExp, message?: string): ValidationResult {
    return {
      valid: regex.test(value),
      errors: regex.test(value) ? [] : [message || 'Invalid format'],
    };
  }

  /**
   * Validate custom rule
   */
  static custom<T>(value: T, rule: ValidationRule<T>): ValidationResult {
    const result = rule(value);
    if (typeof result === 'boolean') {
      return {
        valid: result,
        errors: result ? [] : ['Validation failed'],
      };
    }
    return {
      valid: false,
      errors: [result],
    };
  }
}
