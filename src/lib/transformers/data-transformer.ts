// Enterprise CRM - Data Transformer
// v2.2.0-400K-CRUISE-CONTROL
// Transform data between formats and structures

export interface TransformRule {
  sourceField: string;
  targetField: string;
  transform?: (value: any) => any;
}

/**
 * Data Transformer
 * Transforms data between formats
 */
export class DataTransformer {
  /**
   * Transform entity using rules
   */
  transform(entity: Record<string, any>, rules: TransformRule[]): Record<string, any> {
    const transformed: Record<string, any> = {};

    for (const rule of rules) {
      const sourceValue = entity[rule.sourceField];

      if (rule.transform) {
        transformed[rule.targetField] = rule.transform(sourceValue);
      } else {
        transformed[rule.targetField] = sourceValue;
      }
    }

    return transformed;
  }

  /**
   * Transform array of entities
   */
  transformArray(entities: Record<string, any>[], rules: TransformRule[]): Record<string, any>[] {
    return entities.map(entity => this.transform(entity, rules));
  }

  /**
   * Convert camelCase to snake_case
   */
  toSnakeCase(obj: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      result[snakeKey] = value;
    }

    return result;
  }

  /**
   * Convert snake_case to camelCase
   */
  toCamelCase(obj: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = value;
    }

    return result;
  }

  /**
   * Flatten nested object
   */
  flatten(obj: Record<string, any>, prefix = ''): Record<string, any> {
    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(obj)) {
      const newKey = prefix ? `${prefix}.${key}` : key;

      if (value && typeof value === 'object' && !Array.isArray(value)) {
        Object.assign(result, this.flatten(value, newKey));
      } else {
        result[newKey] = value;
      }
    }

    return result;
  }
}
