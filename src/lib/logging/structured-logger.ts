// Observability - Structured Logger
// v2.2.0-400K-CRUISE-CONTROL
// Structured logging with levels and context

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

/**
 * Structured Logger
 * Provides structured logging with context and levels
 */
export class StructuredLogger {
  private context: Record<string, any> = {};
  private minLevel: LogLevel = LogLevel.INFO;

  /**
   * Set logging context
   */
  setContext(key: string, value: any): void {
    this.context[key] = value;
  }

  /**
   * Set minimum log level
   */
  setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  /**
   * Log info message
   */
  info(message: string, data?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, data);
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, data);
  }

  /**
   * Log error message
   */
  error(message: string, error?: Error, data?: Record<string, any>): void {
    const errorData = error ? {
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
    } : {};

    this.log(LogLevel.ERROR, message, { ...errorData, ...data });
  }

  /**
   * Log fatal message
   */
  fatal(message: string, error?: Error, data?: Record<string, any>): void {
    const errorData = error ? {
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
    } : {};

    this.log(LogLevel.FATAL, message, { ...errorData, ...data });
  }

  /**
   * Internal log method
   */
  private log(level: LogLevel, message: string, data?: Record<string, any>): void {
    if (level < this.minLevel) {
      return;
    }

    const logEntry = {
      timestamp: new Date().toISOString(),
      level: LogLevel[level],
      message,
      context: { ...this.context },
      data: data || {},
    };

    // In production, send to logging service
    console.log(JSON.stringify(logEntry));
  }
}
