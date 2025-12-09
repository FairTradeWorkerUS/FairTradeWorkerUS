// Enterprise CRM - Log Formatter
// v2.2.0-400K-CRUISE-CONTROL
// Log formatting utilities

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  context?: Record<string, any>;
  error?: Error;
}

export interface LogFormatOptions {
  includeTimestamp?: boolean;
  includeLevel?: boolean;
  includeContext?: boolean;
  timestampFormat?: string;
  colorize?: boolean;
}

/**
 * Log Formatter
 * Utility functions for formatting log entries
 */
export class LogFormatter {
  /**
   * Format log entry
   */
  static format(entry: LogEntry, options: LogFormatOptions = {}): string {
    const {
      includeTimestamp = true,
      includeLevel = true,
      includeContext = true,
      timestampFormat = 'ISO',
      colorize = false,
    } = options;

    const parts: string[] = [];

    // Timestamp
    if (includeTimestamp) {
      const timestamp = this.formatTimestamp(entry.timestamp, timestampFormat);
      parts.push(`[${timestamp}]`);
    }

    // Level
    if (includeLevel) {
      const level = colorize
        ? this.colorizeLevel(entry.level)
        : entry.level.toUpperCase().padEnd(5);
      parts.push(level);
    }

    // Message
    parts.push(entry.message);

    // Context
    if (includeContext && entry.context) {
      const contextStr = JSON.stringify(entry.context);
      parts.push(contextStr);
    }

    // Error
    if (entry.error) {
      parts.push(`\n${entry.error.stack || entry.error.message}`);
    }

    return parts.join(' ');
  }

  /**
   * Format timestamp
   */
  private static formatTimestamp(date: Date, format: string): string {
    if (format === 'ISO') {
      return date.toISOString();
    }
    return date.toLocaleString();
  }

  /**
   * Colorize log level
   */
  private static colorizeLevel(level: LogLevel): string {
    const colors: Record<LogLevel, string> = {
      debug: '\x1b[36m', // Cyan
      info: '\x1b[32m', // Green
      warn: '\x1b[33m', // Yellow
      error: '\x1b[31m', // Red
      fatal: '\x1b[35m', // Magenta
    };
    const reset = '\x1b[0m';
    return `${colors[level]}${level.toUpperCase().padEnd(5)}${reset}`;
  }

  /**
   * Format as JSON
   */
  static formatJSON(entry: LogEntry): string {
    return JSON.stringify({
      level: entry.level,
      message: entry.message,
      timestamp: entry.timestamp.toISOString(),
      context: entry.context,
      error: entry.error
        ? {
            name: entry.error.name,
            message: entry.error.message,
            stack: entry.error.stack,
          }
        : undefined,
    });
  }

  /**
   * Format as CSV
   */
  static formatCSV(entry: LogEntry): string {
    const escape = (str: any): string => {
      const s = String(str || '');
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };

    return [
      entry.timestamp.toISOString(),
      entry.level,
      escape(entry.message),
      escape(JSON.stringify(entry.context || {})),
    ].join(',');
  }
}
