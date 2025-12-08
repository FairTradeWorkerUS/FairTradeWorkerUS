// Enterprise CRM - Data Comparator
// v2.2.0-400K-CRUISE-CONTROL
// Compare and diff entity data

/**
 * Data Comparator
 * Compares entities and generates diffs
 */
export class DataComparator {
  /**
   * Compare two entities and return diff
   */
  compare(oldEntity: Record<string, any>, newEntity: Record<string, any>): EntityDiff {
    const changes: Record<string, { old: any; new: any }> = {};

    // Check all keys in both entities
    const allKeys = new Set([...Object.keys(oldEntity), ...Object.keys(newEntity)]);

    for (const key of allKeys) {
      const oldValue = oldEntity[key];
      const newValue = newEntity[key];

      if (oldValue !== newValue) {
        // Deep comparison for objects
        if (this.isDeepEqual(oldValue, newValue)) {
          continue;
        }

        changes[key] = { old: oldValue, new: newValue };
      }
    }

    return {
      hasChanges: Object.keys(changes).length > 0,
      changes,
    };
  }

  /**
   * Deep equality check
   */
  private isDeepEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (typeof a !== typeof b) return false;

    if (typeof a === 'object') {
      if (Array.isArray(a) !== Array.isArray(b)) return false;

      if (Array.isArray(a)) {
        if (a.length !== b.length) return false;
        return a.every((val, idx) => this.isDeepEqual(val, b[idx]));
      }

      const keysA = Object.keys(a);
      const keysB = Object.keys(b);

      if (keysA.length !== keysB.length) return false;
      return keysA.every(key => this.isDeepEqual(a[key], b[key]));
    }

    return false;
  }

  /**
   * Get changed fields only
   */
  getChangedFields(diff: EntityDiff): string[] {
    return Object.keys(diff.changes);
  }

  /**
   * Check if specific field changed
   */
  hasFieldChanged(diff: EntityDiff, field: string): boolean {
    return field in diff.changes;
  }
}

export interface EntityDiff {
  hasChanges: boolean;
  changes: Record<string, { old: any; new: any }>;
}
