// Enterprise CRM - Logger
// v2.2.0-400K-CRUISE-CONTROL
// Structured logging with levels and context

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  context?: Record<string, any>;
  error?: Error;
}

export type LogHandler = (entry: LogEntry) => void | Promise<void>;

/**
 * Logger
 * Structured logging with multiple handlers
 */
export class Logger {
  private handlers: LogHandler[] = [];
  private minLevel: LogLevel;
  private context: Record<string, any> = {};

  constructor(minLevel: LogLevel = LogLevel.INFO) {
    this.minLevel = minLevel;
  }

  /**
   * Add log handler
   */
  addHandler(handler: LogHandler): void {
    this.handlers.push(handler);
  }

  /**
   * Set context
   */
  setContext(context: Record<string, any>): void {
    this.context = { ...this.context, ...context };
  }

  /**
   * Clear context
   */
  clearContext(): void {
    this.context = {};
  }

  /**
   * Log entry
   */
  private async log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): Promise<void> {
    if (level < this.minLevel) {
      return;
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date(),
      context: { ...this.context, ...context },
      error,
    };

    for (const handler of this.handlers) {
      try {
        await handler(entry);
      } catch (err) {
        console.error('Error in log handler:', err);
      }
    }
  }

  /**
   * Debug log
   */
  debug(message: string, context?: Record<string, any>): Promise<void> {
    return this.log(LogLevel.DEBUG, message, context);
  }

  /**
   * Info log
   */
  info(message: string, context?: Record<string, any>): Promise<void> {
    return this.log(LogLevel.INFO, message, context);
  }

  /**
   * Warn log
   */
  warn(message: string, context?: Record<string, any>): Promise<void> {
    return this.log(LogLevel.WARN, message, context);
  }

  /**
   * Error log
   */
  error(message: string, error?: Error, context?: Record<string, any>): Promise<void> {
    return this.log(LogLevel.ERROR, message, context, error);
  }

  /**
   * Fatal log
   */
  fatal(message: string, error?: Error, context?: Record<string, any>): Promise<void> {
    return this.log(LogLevel.FATAL, message, context, error);
  }
}
