// Enterprise CRM - Form Validator
// v2.2.0-400K-CRUISE-CONTROL
// Form validation with field-level and form-level validation

export interface ValidationRule {
  validate: (value: any, formData?: Record<string, any>) => boolean | string;
  message?: string;
}

export interface FieldValidation {
  field: string;
  rules: ValidationRule[];
  required?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
}

/**
 * Form Validator
 * Validates forms with field-level and cross-field validation
 */
export class FormValidator {
  private validations: FieldValidation[] = [];

  /**
   * Add field validation
   */
  addField(field: string, rules: ValidationRule[], required: boolean = false): void {
    this.validations.push({ field, rules, required });
  }

  /**
   * Validate form
   */
  validate(formData: Record<string, any>): ValidationResult {
    const errors: Record<string, string[]> = {};

    for (const validation of this.validations) {
      const { field, rules, required } = validation;
      const value = formData[field];

      // Check required
      if (required && (value === undefined || value === null || value === '')) {
        if (!errors[field]) {
          errors[field] = [];
        }
        errors[field].push(`${field} is required`);
        continue;
      }

      // Skip validation if field is empty and not required
      if (!required && (value === undefined || value === null || value === '')) {
        continue;
      }

      // Apply validation rules
      for (const rule of rules) {
        const result = rule.validate(value, formData);
        if (result !== true) {
          if (!errors[field]) {
            errors[field] = [];
          }
          const message = typeof result === 'string' ? result : (rule.message || `${field} is invalid`);
          errors[field].push(message);
        }
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Clear validations
   */
  clear(): void {
    this.validations = [];
  }
}
