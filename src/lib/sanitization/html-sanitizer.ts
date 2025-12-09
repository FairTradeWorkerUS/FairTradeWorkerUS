// Enterprise CRM - HTML Sanitizer
// v2.2.0-400K-CRUISE-CONTROL
// Sanitize HTML content

export interface SanitizeOptions {
  allowedTags?: string[];
  allowedAttributes?: Record<string, string[]>;
  stripTags?: boolean;
}

/**
 * HTML Sanitizer
 * Sanitize HTML content to prevent XSS
 */
export class HTMLSanitizer {
  private defaultAllowedTags = ['p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li'];
  private defaultAllowedAttributes: Record<string, string[]> = {
    a: ['href', 'title'],
  };

  /**
   * Sanitize HTML string
   */
  sanitize(html: string, options: SanitizeOptions = {}): string {
    const {
      allowedTags = this.defaultAllowedTags,
      allowedAttributes = this.defaultAllowedAttributes,
      stripTags = false,
    } = options;

    if (stripTags) {
      return html.replace(/<[^>]*>/g, '');
    }

    // Simple sanitization - in production, use DOMPurify or similar
    let sanitized = html;

    // Remove script tags and event handlers
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');

    // Remove potentially dangerous tags
    const dangerousTags = ['script', 'iframe', 'object', 'embed', 'link', 'style'];
    for (const tag of dangerousTags) {
      const regex = new RegExp(`<${tag}\\b[^<]*(?:(?!<\\/${tag}>)<[^<]*)*<\\/${tag}>`, 'gi');
      sanitized = sanitized.replace(regex, '');
    }

    // Remove dangerous attributes
    sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
    sanitized = sanitized.replace(/\s*javascript:/gi, '');

    return sanitized;
  }

  /**
   * Strip all HTML tags
   */
  stripTags(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, '');
  }

  /**
   * Escape HTML entities
   */
  escape(html: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return html.replace(/[&<>"']/g, m => map[m]);
  }
}
