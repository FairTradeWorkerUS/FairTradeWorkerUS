// Enterprise CRM - URL Encoder
// v2.2.0-400K-CRUISE-CONTROL
// URL encoding/decoding utilities

/**
 * URL Encoder
 * URL encoding and decoding utilities
 */
export class URLEncoder {
  /**
   * Encode URL component
   */
  encode(component: string): string {
    return encodeURIComponent(component);
  }

  /**
   * Decode URL component
   */
  decode(component: string): string {
    return decodeURIComponent(component);
  }

  /**
   * Encode URL
   */
  encodeURL(url: string): string {
    return encodeURI(url);
  }

  /**
   * Decode URL
   */
  decodeURL(url: string): string {
    return decodeURI(url);
  }

  /**
   * Build query string from object
   */
  buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    }
    return searchParams.toString();
  }

  /**
   * Parse query string to object
   */
  parseQueryString(queryString: string): Record<string, string> {
    const params: Record<string, string> = {};
    const searchParams = new URLSearchParams(queryString);
    for (const [key, value] of searchParams.entries()) {
      params[key] = value;
    }
    return params;
  }

  /**
   * Add query parameters to URL
   */
  addQueryParams(url: string, params: Record<string, any>): string {
    const urlObj = new URL(url);
    for (const [key, value] of Object.entries(params)) {
      if (value !== null && value !== undefined) {
        urlObj.searchParams.append(key, String(value));
      }
    }
    return urlObj.toString();
  }
}
