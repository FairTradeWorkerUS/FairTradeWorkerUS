// Enterprise CRM - Cron Parser
// v2.2.0-400K-CRUISE-CONTROL
// Parse and validate cron expressions

export interface CronExpression {
  minute: string;
  hour: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
}

export interface CronValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Cron Parser
 * Parses and validates cron expressions
 */
export class CronParser {
  /**
   * Parse cron expression
   */
  parse(expression: string): CronExpression {
    const parts = expression.trim().split(/\s+/);

    if (parts.length !== 5) {
      throw new Error('Cron expression must have 5 parts');
    }

    return {
      minute: parts[0],
      hour: parts[1],
      dayOfMonth: parts[2],
      month: parts[3],
      dayOfWeek: parts[4],
    };
  }

  /**
   * Validate cron expression
   */
  validate(expression: string): CronValidationResult {
    const errors: string[] = [];

    try {
      const cron = this.parse(expression);

      // Validate minute (0-59)
      if (!this.validateField(cron.minute, 0, 59)) {
        errors.push('Invalid minute field (0-59)');
      }

      // Validate hour (0-23)
      if (!this.validateField(cron.hour, 0, 23)) {
        errors.push('Invalid hour field (0-23)');
      }

      // Validate day of month (1-31)
      if (!this.validateField(cron.dayOfMonth, 1, 31)) {
        errors.push('Invalid day of month field (1-31)');
      }

      // Validate month (1-12)
      if (!this.validateField(cron.month, 1, 12)) {
        errors.push('Invalid month field (1-12)');
      }

      // Validate day of week (0-7, where 0 and 7 are Sunday)
      if (!this.validateField(cron.dayOfWeek, 0, 7)) {
        errors.push('Invalid day of week field (0-7)');
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    } catch (error: any) {
      errors.push(error.message);
      return {
        valid: false,
        errors,
      };
    }
  }

  /**
   * Validate cron field
   */
  private validateField(field: string, min: number, max: number): boolean {
    // Allow wildcards, ranges, lists, steps
    if (field === '*' || field === '?') {
      return true;
    }

    // Check for ranges (e.g., 1-5)
    if (field.includes('-')) {
      const [start, end] = field.split('-');
      return this.validateField(start, min, max) && this.validateField(end, min, max);
    }

    // Check for lists (e.g., 1,3,5)
    if (field.includes(',')) {
      return field.split(',').every(value => this.validateField(value, min, max));
    }

    // Check for steps (e.g., */5, 1/5)
    if (field.includes('/')) {
      const [base, step] = field.split('/');
      if (base === '*' || base === '?') {
        return this.validateNumber(step, 1, max);
      }
      return this.validateField(base, min, max) && this.validateNumber(step, 1, max);
    }

    // Validate single number
    return this.validateNumber(field, min, max);
  }

  /**
   * Validate number
   */
  private validateNumber(value: string, min: number, max: number): boolean {
    const num = parseInt(value, 10);
    return !isNaN(num) && num >= min && num <= max;
  }

  /**
   * Get next execution time
   */
  getNextExecution(cron: CronExpression, fromDate: Date = new Date()): Date {
    // Simplified implementation - full cron calculation would be more complex
    // This is a placeholder that returns a date 1 hour from now
    const next = new Date(fromDate);
    next.setHours(next.getHours() + 1);
    return next;
  }
}
