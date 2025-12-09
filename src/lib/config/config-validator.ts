// Enterprise CRM - Config Validator
// v2.2.0-400K-CRUISE-CONTROL
// Configuration validation utilities

export interface ConfigSchema {
  [key: string]: {
    type: 'string' | 'number' | 'boolean' | 'object' | 'array';
    required?: boolean;
    default?: any;
    min?: number;
    max?: number;
    pattern?: RegExp;
    enum?: any[];
    validator?: (value: any) => boolean | string;
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: Array<{ key: string; message: string }>;
  config: Record<string, any>;
}

/**
 * Config Validator
 * Utility functions for validating configuration
 */
export class ConfigValidator {
  /**
   * Validate configuration against schema
   */
  static validate(
    config: Record<string, any>,
    schema: ConfigSchema
  ): ValidationResult {
    const errors: Array<{ key: string; message: string }> = [];
    const validated: Record<string, any> = {};

    for (const [key, rule] of Object.entries(schema)) {
      const value = config[key];

      // Check required
      if (rule.required && (value === undefined || value === null)) {
        errors.push({ key, message: `${key} is required` });
        continue;
      }

      // Use default if missing
      const finalValue = value !== undefined && value !== null ? value : rule.default;

      // Skip validation if not required and no value
      if (!rule.required && finalValue === undefined) {
        continue;
      }

      // Type validation
      const typeError = this.validateType(key, finalValue, rule.type);
      if (typeError) {
        errors.push(typeError);
        continue;
      }

      // Number range validation
      if (rule.type === 'number') {
        if (rule.min !== undefined && finalValue < rule.min) {
          errors.push({
            key,
            message: `${key} must be at least ${rule.min}`,
          });
          continue;
        }
        if (rule.max !== undefined && finalValue > rule.max) {
          errors.push({
            key,
            message: `${key} must be at most ${rule.max}`,
          });
          continue;
        }
      }

      // String pattern validation
      if (rule.type === 'string' && rule.pattern) {
        if (!rule.pattern.test(finalValue)) {
          errors.push({
            key,
            message: `${key} does not match required pattern`,
          });
          continue;
        }
      }

      // Enum validation
      if (rule.enum && !rule.enum.includes(finalValue)) {
        errors.push({
          key,
          message: `${key} must be one of: ${rule.enum.join(', ')}`,
        });
        continue;
      }

      // Custom validator
      if (rule.validator) {
        const result = rule.validator(finalValue);
        if (result !== true) {
          errors.push({
            key,
            message: typeof result === 'string' ? result : `${key} validation failed`,
          });
          continue;
        }
      }

      validated[key] = finalValue;
    }

    return {
      valid: errors.length === 0,
      errors,
      config: validated,
    };
  }

  /**
   * Validate type
   */
  private static validateType(
    key: string,
    value: any,
    type: string
  ): { key: string; message: string } | null {
    const actualType = Array.isArray(value)
      ? 'array'
      : value === null
      ? 'null'
      : typeof value;

    if (type === 'array' && actualType !== 'array') {
      return { key, message: `${key} must be an array` };
    }

    if (type !== 'array' && actualType !== type) {
      return { key, message: `${key} must be of type ${type}` };
    }

    return null;
  }
}
