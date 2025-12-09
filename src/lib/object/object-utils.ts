// Enterprise CRM - Object Utils
// v2.2.0-400K-CRUISE-CONTROL
// Object manipulation utilities

/**
 * Object Utils
 * Utility functions for object operations
 */
export class ObjectUtils {
  /**
   * Pick properties from object
   */
  static pick<T extends Record<string, any>, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
    const result = {} as Pick<T, K>;
    for (const key of keys) {
      if (key in obj) {
        result[key] = obj[key];
      }
    }
    return result;
  }

  /**
   * Omit properties from object
   */
  static omit<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const result = { ...obj };
    for (const key of keys) {
      delete result[key];
    }
    return result;
  }

  /**
   * Deep merge objects
   */
  static merge<T extends Record<string, any>>(target: T, ...sources: Partial<T>[]): T {
    const result = { ...target } as T;
    for (const source of sources) {
      for (const key in source) {
        if (source[key] !== undefined && source[key] !== null) {
          const sourceValue = source[key];
          const targetValue = result[key];
          if (sourceValue && typeof sourceValue === 'object' && !Array.isArray(sourceValue) && 
              targetValue && typeof targetValue === 'object' && !Array.isArray(targetValue)) {
            result[key] = this.merge(targetValue as Record<string, any>, sourceValue as Record<string, any>) as T[Extract<keyof T, string>];
          } else {
            result[key] = sourceValue as T[Extract<keyof T, string>];
          }
        }
      }
    }
    return result;
  }

  /**
   * Check if object is empty
   */
  static isEmpty(obj: Record<string, any>): boolean {
    return Object.keys(obj).length === 0;
  }

  /**
   * Get nested value from object
   */
  static get(obj: Record<string, any>, path: string, defaultValue?: any): any {
    const keys = path.split('.');
    let result = obj;

    for (const key of keys) {
      if (result === null || result === undefined) {
        return defaultValue;
      }
      result = result[key];
    }

    return result === undefined ? defaultValue : result;
  }

  /**
   * Set nested value in object
   */
  static set(obj: Record<string, any>, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object' || current[key] === null) {
        current[key] = {};
      }
      current = current[key];
    }

    current[keys[keys.length - 1]] = value;
  }

  /**
   * Check if objects are deeply equal
   */
  static deepEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (a === null || b === null) return false;
    if (typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!this.deepEqual(a[key], b[key])) return false;
    }

    return true;
  }
}
