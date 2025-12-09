// Enterprise CRM - URL Builder
// v2.2.0-400K-CRUISE-CONTROL
// URL construction and manipulation utilities

export interface QueryParams {
  [key: string]: string | number | boolean | null | undefined | (string | number | boolean)[];
}

/**
 * URL Builder
 * Utilities for building and manipulating URLs
 */
export class URLBuilder {
  private base: string;
  private pathSegments: string[] = [];
  private queryParams: QueryParams = {};

  constructor(base: string = '') {
    this.base = base;
  }

  /**
   * Add path segment
   */
  path(segment: string): this {
    if (segment) {
      this.pathSegments.push(segment);
    }
    return this;
  }

  /**
   * Add query parameter
   */
  query(key: string, value: string | number | boolean | null | undefined): this {
    if (value !== undefined && value !== null) {
      this.queryParams[key] = value;
    }
    return this;
  }

  /**
   * Add multiple query parameters
   */
  queries(params: QueryParams): this {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        this.queryParams[key] = value;
      }
    }
    return this;
  }

  /**
   * Build URL string
   */
  build(): string {
    let url = this.base;

    // Add path segments
    if (this.pathSegments.length > 0) {
      const path = this.pathSegments
        .map(segment => segment.replace(/^\/+|\/+$/g, ''))
        .filter(segment => segment.length > 0)
        .join('/');

      if (path) {
        url = url.replace(/\/+$/, '') + '/' + path;
      }
    }

    // Add query string
    const queryString = this.buildQueryString();
    if (queryString) {
      url += '?' + queryString;
    }

    return url;
  }

  /**
   * Build query string from params
   */
  private buildQueryString(): string {
    const parts: string[] = [];

    for (const [key, value] of Object.entries(this.queryParams)) {
      if (value === undefined || value === null) continue;

      if (Array.isArray(value)) {
        for (const item of value) {
          parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`);
        }
      } else {
        parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
      }
    }

    return parts.join('&');
  }

  /**
   * Reset builder
   */
  reset(): this {
    this.pathSegments = [];
    this.queryParams = {};
    return this;
  }

  /**
   * Static factory method
   */
  static create(base: string = ''): URLBuilder {
    return new URLBuilder(base);
  }

  /**
   * Parse URL into builder
   */
  static parse(url: string): URLBuilder {
    try {
      const urlObj = new URL(url);
      const builder = new URLBuilder(`${urlObj.protocol}//${urlObj.host}`);
      
      // Add path
      const pathSegments = urlObj.pathname.split('/').filter(p => p);
      for (const segment of pathSegments) {
        builder.path(segment);
      }

      // Add query params
      urlObj.searchParams.forEach((value, key) => {
        builder.query(key, value);
      });

      return builder;
    } catch {
      return new URLBuilder(url);
    }
  }
}
