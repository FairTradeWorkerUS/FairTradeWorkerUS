// Enterprise CRM - Comparator
// v2.2.0-400K-CRUISE-CONTROL
// Comparison utilities for sorting and equality

export type CompareResult = -1 | 0 | 1;
export type CompareFunction<T> = (a: T, b: T) => CompareResult;

/**
 * Comparator
 * Utilities for comparing values
 */
export class Comparator {
  /**
   * Compare two values (generic)
   */
  static compare<T>(a: T, b: T): CompareResult {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }

  /**
   * Compare numbers
   */
  static compareNumbers(a: number, b: number): CompareResult {
    if (isNaN(a) && isNaN(b)) return 0;
    if (isNaN(a)) return 1;
    if (isNaN(b)) return -1;
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }

  /**
   * Compare strings (case-sensitive)
   */
  static compareStrings(a: string, b: string): CompareResult {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }

  /**
   * Compare strings (case-insensitive)
   */
  static compareStringsIgnoreCase(a: string, b: string): CompareResult {
    return this.compareStrings(a.toLowerCase(), b.toLowerCase());
  }

  /**
   * Compare dates
   */
  static compareDates(a: Date, b: Date): CompareResult {
    return this.compareNumbers(a.getTime(), b.getTime());
  }

  /**
   * Compare by key
   */
  static compareBy<T>(key: keyof T, order: 'asc' | 'desc' = 'asc'): CompareFunction<T> {
    return (a: T, b: T) => {
      const aVal = a[key];
      const bVal = b[key];
      const result = this.compare(aVal as any, bVal as any);
      return order === 'asc' ? result : -result as CompareResult;
    };
  }

  /**
   * Compare by multiple keys
   */
  static compareByMultiple<T>(
    keys: Array<{ key: keyof T; order?: 'asc' | 'desc' }>
  ): CompareFunction<T> {
    return (a: T, b: T) => {
      for (const { key, order = 'asc' } of keys) {
        const aVal = a[key];
        const bVal = b[key];
        const result = this.compare(aVal as any, bVal as any);
        if (result !== 0) {
          return order === 'asc' ? result : -result as CompareResult;
        }
      }
      return 0;
    };
  }

  /**
   * Reverse comparator
   */
  static reverse<T>(comparator: CompareFunction<T>): CompareFunction<T> {
    return (a: T, b: T) => {
      const result = comparator(a, b);
      return -result as CompareResult;
    };
  }

  /**
   * Chain comparators
   */
  static chain<T>(...comparators: CompareFunction<T>[]): CompareFunction<T> {
    return (a: T, b: T) => {
      for (const comparator of comparators) {
        const result = comparator(a, b);
        if (result !== 0) return result;
      }
      return 0;
    };
  }
}
