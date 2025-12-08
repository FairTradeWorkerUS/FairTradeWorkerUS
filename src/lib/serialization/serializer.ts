// Enterprise CRM - Serializer
// v2.2.0-400K-CRUISE-CONTROL
// Data serialization utilities

/**
 * Serializer
 * Serialize and deserialize data
 */
export class Serializer {
  /**
   * Serialize to JSON
   */
  toJSON<T>(data: T): string {
    return JSON.stringify(data, null, 2);
  }

  /**
   * Deserialize from JSON
   */
  fromJSON<T>(json: string): T {
    return JSON.parse(json) as T;
  }

  /**
   * Serialize to base64
   */
  toBase64(data: string): string {
    if (typeof window !== 'undefined' && window.btoa) {
      return window.btoa(data);
    }
    // Node.js fallback
    return Buffer.from(data).toString('base64');
  }

  /**
   * Deserialize from base64
   */
  fromBase64(base64: string): string {
    if (typeof window !== 'undefined' && window.atob) {
      return window.atob(base64);
    }
    // Node.js fallback
    return Buffer.from(base64, 'base64').toString();
  }

  /**
   * Serialize object to query string
   */
  toQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    }
    return searchParams.toString();
  }

  /**
   * Deserialize query string to object
   */
  fromQueryString(queryString: string): Record<string, string> {
    const params: Record<string, string> = {};
    const searchParams = new URLSearchParams(queryString);
    for (const [key, value] of searchParams.entries()) {
      params[key] = value;
    }
    return params;
  }

  /**
   * Deep clone object
   */
  clone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj)) as T;
  }
}
