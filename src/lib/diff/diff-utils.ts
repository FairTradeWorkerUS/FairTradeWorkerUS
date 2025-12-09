// Enterprise CRM - Diff Utils
// v2.2.0-400K-CRUISE-CONTROL
// Diff and comparison utilities

export interface DiffResult {
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  path: string;
  oldValue?: any;
  newValue?: any;
}

/**
 * Diff Utils
 * Compare objects and generate diffs
 */
export class DiffUtils {
  /**
   * Generate diff between two objects
   */
  static diff(oldObj: Record<string, any>, newObj: Record<string, any>, path: string = ''): DiffResult[] {
    const diffs: DiffResult[] = [];
    const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);

    for (const key of allKeys) {
      const currentPath = path ? `${path}.${key}` : key;
      const oldValue = oldObj[key];
      const newValue = newObj[key];

      if (!(key in oldObj)) {
        diffs.push({
          type: 'added',
          path: currentPath,
          newValue,
        });
      } else if (!(key in newObj)) {
        diffs.push({
          type: 'removed',
          path: currentPath,
          oldValue,
        });
      } else if (this.isObject(oldValue) && this.isObject(newValue)) {
        diffs.push(...this.diff(oldValue, newValue, currentPath));
      } else if (oldValue !== newValue) {
        diffs.push({
          type: 'modified',
          path: currentPath,
          oldValue,
          newValue,
        });
      } else {
        diffs.push({
          type: 'unchanged',
          path: currentPath,
          oldValue,
          newValue,
        });
      }
    }

    return diffs;
  }

  /**
   * Check if value is object
   */
  private static isObject(value: any): boolean {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Generate patch from diff
   */
  static generatePatch(diffs: DiffResult[]): Record<string, any> {
    const patch: Record<string, any> = {};

    for (const diff of diffs) {
      if (diff.type === 'added' || diff.type === 'modified') {
        this.setNestedValue(patch, diff.path, diff.newValue);
      } else if (diff.type === 'removed') {
        this.setNestedValue(patch, diff.path, undefined);
      }
    }

    return patch;
  }

  /**
   * Set nested value in object
   */
  private static setNestedValue(obj: Record<string, any>, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }

    current[keys[keys.length - 1]] = value;
  }
}
