// Enterprise CRM - Search Utils
// v2.2.0-400K-CRUISE-CONTROL
// Search and filtering utilities

export interface SearchOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  fuzzy?: boolean;
}

/**
 * Search Utils
 * Utility functions for search operations
 */
export class SearchUtils {
  /**
   * Search text in string
   */
  static search(text: string, query: string, options: SearchOptions = {}): boolean {
    const { caseSensitive = false, wholeWord = false } = options;
    let searchText = text;
    let searchQuery = query;

    if (!caseSensitive) {
      searchText = text.toLowerCase();
      searchQuery = query.toLowerCase();
    }

    if (wholeWord) {
      const regex = new RegExp(`\\b${this.escapeRegex(searchQuery)}\\b`, caseSensitive ? 'g' : 'gi');
      return regex.test(text);
    }

    return searchText.includes(searchQuery);
  }

  /**
   * Highlight search terms in text
   */
  static highlight(text: string, query: string, options: SearchOptions = {}): string {
    const { caseSensitive = false } = options;
    const regex = new RegExp(
      this.escapeRegex(query),
      caseSensitive ? 'g' : 'gi'
    );
    return text.replace(regex, match => `<mark>${match}</mark>`);
  }

  /**
   * Filter array by search query
   */
  static filter<T>(
    array: T[],
    query: string,
    searchFn: (item: T) => string | string[],
    options: SearchOptions = {}
  ): T[] {
    return array.filter(item => {
      const searchable = searchFn(item);
      const searchStrings = Array.isArray(searchable) ? searchable : [searchable];

      return searchStrings.some(str => this.search(String(str), query, options));
    });
  }

  /**
   * Get search score (relevance)
   */
  static getScore(text: string, query: string): number {
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();

    if (lowerText === lowerQuery) return 100;
    if (lowerText.startsWith(lowerQuery)) return 90;
    if (lowerText.includes(lowerQuery)) return 50;

    // Fuzzy matching score
    let score = 0;
    for (let i = 0; i < query.length; i++) {
      if (lowerText.includes(lowerQuery[i])) {
        score += 10;
      }
    }

    return score;
  }

  /**
   * Escape regex special characters
   */
  private static escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
