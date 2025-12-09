// Enterprise CRM - Collection Utils
// v2.2.0-400K-CRUISE-CONTROL
// Collection manipulation utilities

/**
 * Collection Utils
 * Utility functions for working with collections
 */
export class CollectionUtils {
  /**
   * Group items by key
   */
  static groupBy<T, K extends string | number>(
    items: T[],
    keyFn: (item: T) => K
  ): Record<K, T[]> {
    const groups = {} as Record<K, T[]>;

    for (const item of items) {
      const key = keyFn(item);
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
    }

    return groups;
  }

  /**
   * Partition items into two arrays
   */
  static partition<T>(
    items: T[],
    predicate: (item: T) => boolean
  ): [T[], T[]] {
    const truthy: T[] = [];
    const falsy: T[] = [];

    for (const item of items) {
      if (predicate(item)) {
        truthy.push(item);
      } else {
        falsy.push(item);
      }
    }

    return [truthy, falsy];
  }

  /**
   * Find maximum by key
   */
  static maxBy<T>(
    items: T[],
    keyFn: (item: T) => number
  ): T | null {
    if (items.length === 0) return null;

    let max = items[0];
    let maxValue = keyFn(max);

    for (const item of items) {
      const value = keyFn(item);
      if (value > maxValue) {
        max = item;
        maxValue = value;
      }
    }

    return max;
  }

  /**
   * Find minimum by key
   */
  static minBy<T>(
    items: T[],
    keyFn: (item: T) => number
  ): T | null {
    if (items.length === 0) return null;

    let min = items[0];
    let minValue = keyFn(min);

    for (const item of items) {
      const value = keyFn(item);
      if (value < minValue) {
        min = item;
        minValue = value;
      }
    }

    return min;
  }

  /**
   * Count items by key
   */
  static countBy<T, K extends string | number>(
    items: T[],
    keyFn: (item: T) => K
  ): Record<K, number> {
    const counts = {} as Record<K, number>;

    for (const item of items) {
      const key = keyFn(item);
      counts[key] = (counts[key] || 0) + 1;
    }

    return counts;
  }

  /**
   * Flatten nested arrays
   */
  static flatten<T>(arrays: T[][]): T[] {
    return arrays.reduce((acc, arr) => acc.concat(arr), []);
  }

  /**
   * Flatten deeply nested arrays
   */
  static flattenDeep<T>(arrays: any[]): T[] {
    const result: T[] = [];

    for (const item of arrays) {
      if (Array.isArray(item)) {
        result.push(...this.flattenDeep<T>(item));
      } else {
        result.push(item as T);
      }
    }

    return result;
  }

  /**
   * Get unique items
   */
  static unique<T>(items: T[]): T[] {
    return Array.from(new Set(items));
  }

  /**
   * Get unique items by key
   */
  static uniqueBy<T, K>(items: T[], keyFn: (item: T) => K): T[] {
    const seen = new Set<K>();
    const result: T[] = [];

    for (const item of items) {
      const key = keyFn(item);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    }

    return result;
  }
}
