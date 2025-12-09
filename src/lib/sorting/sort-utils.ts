// Enterprise CRM - Sort Utils
// v2.2.0-400K-CRUISE-CONTROL
// Sorting utilities

export type SortOrder = 'asc' | 'desc';
export type SortFunction<T> = (a: T, b: T) => number;

/**
 * Sort Utils
 * Utility functions for sorting
 */
export class SortUtils {
  /**
   * Sort array by key
   */
  static sortBy<T>(array: T[], key: keyof T | ((item: T) => any), order: SortOrder = 'asc'): T[] {
    const sorted = [...array];
    const multiplier = order === 'asc' ? 1 : -1;

    sorted.sort((a, b) => {
      const aVal = typeof key === 'function' ? key(a) : a[key];
      const bVal = typeof key === 'function' ? key(b) : b[key];

      if (aVal < bVal) return -1 * multiplier;
      if (aVal > bVal) return 1 * multiplier;
      return 0;
    });

    return sorted;
  }

  /**
   * Sort by multiple keys
   */
  static sortByMultiple<T>(
    array: T[],
    keys: Array<keyof T | ((item: T) => any)>,
    orders: SortOrder[] = []
  ): T[] {
    const sorted = [...array];

    sorted.sort((a, b) => {
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const order = orders[i] || 'asc';
        const multiplier = order === 'asc' ? 1 : -1;

        const aVal = typeof key === 'function' ? key(a) : a[key];
        const bVal = typeof key === 'function' ? key(b) : b[key];

        if (aVal < bVal) return -1 * multiplier;
        if (aVal > bVal) return 1 * multiplier;
      }
      return 0;
    });

    return sorted;
  }

  /**
   * Natural sort (handles numbers in strings)
   */
  static naturalSort(array: string[]): string[] {
    return [...array].sort((a, b) => {
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    });
  }

  /**
   * Shuffle array (Fisher-Yates)
   */
  static shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Reverse array
   */
  static reverse<T>(array: T[]): T[] {
    return [...array].reverse();
  }
}
