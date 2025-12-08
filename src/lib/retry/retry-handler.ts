// Enterprise CRM - Retry Handler
// v2.2.0-400K-CRUISE-CONTROL
// Retry logic with exponential backoff

export interface RetryOptions {
  maxAttempts?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
  retryable?: (error: any) => boolean;
}

/**
 * Retry Handler
 * Retry operations with exponential backoff
 */
export class RetryHandler {
  /**
   * Retry function with exponential backoff
   */
  static async retry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const {
      maxAttempts = 3,
      initialDelay = 1000,
      maxDelay = 30000,
      backoffMultiplier = 2,
      retryable = () => true,
    } = options;

    let lastError: any;
    let delay = initialDelay;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error: any) {
        lastError = error;

        if (!retryable(error) || attempt === maxAttempts) {
          throw error;
        }

        await this.sleep(delay);
        delay = Math.min(delay * backoffMultiplier, maxDelay);
      }
    }

    throw lastError;
  }

  /**
   * Sleep for specified milliseconds
   */
  private static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Retry with custom delay function
   */
  static async retryWithCustomDelay<T>(
    fn: () => Promise<T>,
    maxAttempts: number = 3,
    getDelay: (attempt: number) => number
  ): Promise<T> {
    let lastError: any;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error: any) {
        lastError = error;

        if (attempt === maxAttempts) {
          throw error;
        }

        const delay = getDelay(attempt);
        await this.sleep(delay);
      }
    }

    throw lastError;
  }
}
