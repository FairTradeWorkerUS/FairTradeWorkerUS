// Enterprise CRM - Validator Builder
// v2.2.0-400K-CRUISE-CONTROL
// Fluent validator builder

export type ValidationRule<T = any> = (value: T) => boolean | string;

export interface ValidatorField<T = any> {
  name: string;
  rules: ValidationRule<T>[];
  required?: boolean;
  message?: string;
}

export class ValidatorBuilder {
  private fields: ValidatorField[] = [];

  /**
   * Add field with rules
   */
  field<T>(name: string): FieldBuilder<T> {
    return new FieldBuilder<T>(name, this);
  }

  /**
   * Add field to builder
   */
  addField<T>(field: ValidatorField<T>): void {
    this.fields.push(field as ValidatorField);
  }

  /**
   * Validate data
   */
  validate(data: Record<string, any>): { valid: boolean; errors: Record<string, string[]> } {
    const errors: Record<string, string[]> = {};

    for (const field of this.fields) {
      const value = data[field.name];

      // Check required
      if (field.required && (value === undefined || value === null || value === '')) {
        if (!errors[field.name]) {
          errors[field.name] = [];
        }
        errors[field.name].push(field.message || `${field.name} is required`);
        continue;
      }

      // Skip validation if not required and empty
      if (!field.required && (value === undefined || value === null || value === '')) {
        continue;
      }

      // Apply rules
      for (const rule of field.rules) {
        const result = rule(value);
        if (result !== true) {
          if (!errors[field.name]) {
            errors[field.name] = [];
          }
          const message = typeof result === 'string' ? result : (field.message || `${field.name} is invalid`);
          errors[field.name].push(message);
        }
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Clear all fields
   */
  clear(): void {
    this.fields = [];
  }
}

export class FieldBuilder<T = any> {
  private field: ValidatorField<T>;

  constructor(name: string, private builder: ValidatorBuilder) {
    this.field = {
      name,
      rules: [],
      required: false,
    };
  }

  /**
   * Mark field as required
   */
  required(message?: string): this {
    this.field.required = true;
    if (message) {
      this.field.message = message;
    }
    return this;
  }

  /**
   * Add validation rule
   */
  rule(rule: ValidationRule<T>, message?: string): this {
    this.field.rules.push(rule);
    if (message) {
      this.field.message = message;
    }
    return this;
  }

  /**
   * Build and add to validator
   */
  build(): ValidatorBuilder {
    this.builder.addField(this.field);
    return this.builder;
  }
}
