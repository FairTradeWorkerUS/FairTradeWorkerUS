// Enterprise CRM - Template Engine
// v2.2.0-400K-CRUISE-CONTROL
// Handlebars-style template rendering

export interface TemplateContext {
  [key: string]: any;
}

/**
 * Template Engine
 * Renders templates with variable substitution
 */
export class TemplateEngine {
  /**
   * Render template with context
   */
  render(template: string, context: TemplateContext): string {
    let result = template;

    // Replace {{variable}} patterns
    result = result.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      const trimmedKey = key.trim();
      const value = this.getNestedValue(context, trimmedKey);
      return value !== undefined ? String(value) : match;
    });

    // Replace {{#if condition}}...{{/if}} blocks
    result = result.replace(/\{\{#if\s+([^}]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, condition, content) => {
      const value = this.getNestedValue(context, condition.trim());
      return this.isTruthy(value) ? content : '';
    });

    // Replace {{#each array}}...{{/each}} blocks
    result = result.replace(/\{\{#each\s+([^}]+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (match, arrayKey, content) => {
      const array = this.getNestedValue(context, arrayKey.trim());
      if (!Array.isArray(array)) {
        return '';
      }

      return array.map((item, index) => {
        const itemContext = { ...context, '@index': index, '@first': index === 0, '@last': index === array.length - 1, ...item };
        return this.render(content, itemContext);
      }).join('');
    });

    return result;
  }

  /**
   * Get nested value from object
   */
  private getNestedValue(obj: any, path: string): any {
    const keys = path.split('.');
    let value = obj;

    for (const key of keys) {
      if (value === null || value === undefined) {
        return undefined;
      }
      value = value[key];
    }

    return value;
  }

  /**
   * Check if value is truthy
   */
  private isTruthy(value: any): boolean {
    if (value === null || value === undefined) {
      return false;
    }
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'number') {
      return value !== 0;
    }
    if (typeof value === 'string') {
      return value.length > 0;
    }
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    if (typeof value === 'object') {
      return Object.keys(value).length > 0;
    }
    return Boolean(value);
  }
}
