// Enterprise CRM - Error Handler
// v2.2.0-400K-CRUISE-CONTROL
// Centralized error handling

export interface ErrorInfo {
  message: string;
  code: string;
  statusCode?: number;
  details?: any;
  timestamp: Date;
  stack?: string;
}

export type ErrorHandlerFn = (error: ErrorInfo) => void | Promise<void>;

/**
 * Error Handler
 * Centralized error handling with handlers
 */
export class ErrorHandler {
  private handlers: ErrorHandlerFn[] = [];

  /**
   * Register error handler
   */
  registerHandler(handler: ErrorHandlerFn): void {
    this.handlers.push(handler);
  }

  /**
   * Handle error
   */
  async handle(error: Error | ErrorInfo): Promise<void> {
    const errorInfo: ErrorInfo = this.normalizeError(error);

    for (const handler of this.handlers) {
      try {
        await handler(errorInfo);
      } catch (handlerError) {
        console.error('Error in error handler:', handlerError);
      }
    }
  }

  /**
   * Normalize error to ErrorInfo
   */
  private normalizeError(error: Error | ErrorInfo): ErrorInfo {
    if ('message' in error && 'code' in error) {
      return error as ErrorInfo;
    }

    const err = error as Error;
    return {
      message: err.message || 'Unknown error',
      code: err.name || 'ERROR',
      timestamp: new Date(),
      stack: err.stack,
    };
  }

  /**
   * Create error info
   */
  createErrorInfo(
    message: string,
    code: string,
    statusCode?: number,
    details?: any
  ): ErrorInfo {
    return {
      message,
      code,
      statusCode,
      details,
      timestamp: new Date(),
    };
  }
}
