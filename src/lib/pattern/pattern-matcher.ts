// Enterprise CRM - Pattern Matcher
// v2.2.0-400K-CRUISE-CONTROL
// Pattern matching utilities

export type Pattern<T> = string | RegExp | ((value: T) => boolean);

/**
 * Pattern Matcher
 * Utility functions for pattern matching
 */
export class PatternMatcher {
  /**
   * Check if value matches pattern
   */
  static matches<T>(value: T, pattern: Pattern<T>): boolean {
    if (typeof pattern === 'string') {
      return String(value).includes(pattern);
    }

    if (pattern instanceof RegExp) {
      return pattern.test(String(value));
    }

    if (typeof pattern === 'function') {
      return pattern(value);
    }

    return false;
  }

  /**
   * Find all matches in array
   */
  static findAll<T>(items: T[], pattern: Pattern<T>): T[] {
    return items.filter(item => this.matches(item, pattern));
  }

  /**
   * Find first match in array
   */
  static findFirst<T>(items: T[], pattern: Pattern<T>): T | null {
    for (const item of items) {
      if (this.matches(item, pattern)) {
        return item;
      }
    }
    return null;
  }

  /**
   * Replace matches in string
   */
  static replace(
    str: string,
    pattern: Pattern<string>,
    replacement: string | ((match: string) => string)
  ): string {
    if (typeof pattern === 'string') {
      return str.replace(new RegExp(pattern, 'g'), replacement as string);
    }

    if (pattern instanceof RegExp) {
      const regex = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
      if (typeof replacement === 'function') {
        return str.replace(regex, replacement);
      }
      return str.replace(regex, replacement);
    }

    // Function pattern - manual replacement
    const result: string[] = [];
    let lastIndex = 0;

    for (let i = 0; i < str.length; i++) {
      const substr = str.substring(i);
      if (pattern(substr)) {
        const match = str.substring(i, i + 1); // Single character for simplicity
        const repl = typeof replacement === 'function' ? replacement(match) : replacement;
        result.push(str.substring(lastIndex, i), repl);
        lastIndex = i + 1;
      }
    }

    result.push(str.substring(lastIndex));
    return result.join('');
  }

  /**
   * Extract matches from string
   */
  static extract(str: string, pattern: RegExp): string[] {
    const matches: string[] = [];
    let match: RegExpExecArray | null;

    const regex = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
    while ((match = regex.exec(str)) !== null) {
      matches.push(match[0]);
      if (!pattern.flags.includes('g')) break;
    }

    return matches;
  }

  /**
   * Validate format
   */
  static validate(value: string, pattern: Pattern<string>): boolean {
    return this.matches(value, pattern);
  }
}
