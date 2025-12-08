// Enterprise CRM - Schema Validator
// v2.2.0-400K-CRUISE-CONTROL
// JSON Schema validation for entities

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * Schema Validator
 * Validates data against JSON schemas
 */
export class SchemaValidator {
  private schemas: Map<string, any> = new Map();

  /**
   * Register schema
   */
  registerSchema(name: string, schema: any): void {
    this.schemas.set(name, schema);
  }

  /**
   * Validate data against schema
   */
  validate(name: string, data: any): ValidationResult {
    const schema = this.schemas.get(name);
    if (!schema) {
      return {
        valid: false,
        errors: [{ field: '', message: `Schema ${name} not found`, code: 'SCHEMA_NOT_FOUND' }],
      };
    }

    return this.validateAgainstSchema(schema, data);
  }

  /**
   * Validate against schema recursively
   */
  private validateAgainstSchema(schema: any, data: any, path = ''): ValidationResult {
    const errors: ValidationError[] = [];

    // Type validation
    if (schema.type) {
      const actualType = Array.isArray(data) ? 'array' : typeof data;
      if (actualType !== schema.type) {
        errors.push({
          field: path || 'root',
          message: `Expected type ${schema.type}, got ${actualType}`,
          code: 'TYPE_MISMATCH',
        });
      }
    }

    // Required fields
    if (schema.required && typeof data === 'object' && !Array.isArray(data)) {
      for (const field of schema.required) {
        if (!(field in data)) {
          errors.push({
            field: path ? `${path}.${field}` : field,
            message: `Required field ${field} is missing`,
            code: 'REQUIRED_MISSING',
          });
        }
      }
    }

    // Properties validation
    if (schema.properties && typeof data === 'object' && !Array.isArray(data)) {
      for (const [key, value] of Object.entries(data)) {
        const propertySchema = schema.properties[key];
        if (propertySchema) {
          const fieldPath = path ? `${path}.${key}` : key;
          const result = this.validateAgainstSchema(propertySchema, value, fieldPath);
          errors.push(...result.errors);
        }
      }
    }

    // Enum validation
    if (schema.enum && !schema.enum.includes(data)) {
      errors.push({
        field: path || 'root',
        message: `Value must be one of: ${schema.enum.join(', ')}`,
        code: 'ENUM_MISMATCH',
      });
    }

    // Minimum/Maximum
    if (schema.minimum !== undefined && typeof data === 'number' && data < schema.minimum) {
      errors.push({
        field: path || 'root',
        message: `Value must be >= ${schema.minimum}`,
        code: 'MINIMUM_VIOLATION',
      });
    }

    if (schema.maximum !== undefined && typeof data === 'number' && data > schema.maximum) {
      errors.push({
        field: path || 'root',
        message: `Value must be <= ${schema.maximum}`,
        code: 'MAXIMUM_VIOLATION',
      });
    }

    // Pattern (regex)
    if (schema.pattern && typeof data === 'string') {
      const regex = new RegExp(schema.pattern);
      if (!regex.test(data)) {
        errors.push({
          field: path || 'root',
          message: `Value does not match pattern: ${schema.pattern}`,
          code: 'PATTERN_MISMATCH',
        });
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
