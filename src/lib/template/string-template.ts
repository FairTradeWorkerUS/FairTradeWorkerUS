// Enterprise CRM - String Template
// v2.2.0-400K-CRUISE-CONTROL
// String template processing utilities

export interface TemplateOptions {
  defaultValue?: string;
  strict?: boolean;
}

/**
 * String Template
 * Utility functions for string templating
 */
export class StringTemplate {
  /**
   * Replace template variables in string
   */
  static replace(
    template: string,
    variables: Record<string, any>,
    options: TemplateOptions = {}
  ): string {
    const { defaultValue = '', strict = false } = options;

    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      if (key in variables) {
        return String(variables[key]);
      }

      if (strict) {
        throw new Error(`Missing template variable: ${key}`);
      }

      return defaultValue;
    });
  }

  /**
   * Replace with function
   */
  static replaceWith(
    template: string,
    replacer: (key: string) => string
  ): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return replacer(key);
    });
  }

  /**
   * Replace with regex pattern
   */
  static replacePattern(
    template: string,
    pattern: RegExp,
    replacer: (match: string, ...args: any[]) => string
  ): string {
    return template.replace(pattern, replacer);
  }

  /**
   * Escape template syntax
   */
  static escape(template: string): string {
    return template.replace(/\{\{/g, '\\{\\{').replace(/\}\}/g, '\\}\\}');
  }

  /**
   * Unescape template syntax
   */
  static unescape(template: string): string {
    return template.replace(/\\\{\\\{/g, '{{').replace(/\\\}\\\}/g, '}}');
  }

  /**
   * Extract variables from template
   */
  static extractVariables(template: string): string[] {
    const matches = template.matchAll(/\{\{(\w+)\}\}/g);
    const variables: string[] = [];
    for (const match of matches) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }
    return variables;
  }

  /**
   * Validate template variables
   */
  static validate(
    template: string,
    variables: Record<string, any>
  ): { valid: boolean; missing: string[] } {
    const required = this.extractVariables(template);
    const missing = required.filter(key => !(key in variables));

    return {
      valid: missing.length === 0,
      missing,
    };
  }
}
