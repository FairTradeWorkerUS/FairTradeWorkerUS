// Enterprise CRM - Backoff Strategies
// v2.2.0-400K-CRUISE-CONTROL
// Retry backoff strategies

export type BackoffStrategy = 'linear' | 'exponential' | 'fibonacci' | 'fixed';

export interface BackoffOptions {
  strategy?: BackoffStrategy;
  initialDelay?: number;
  maxDelay?: number;
  multiplier?: number;
  jitter?: boolean;
}

/**
 * Backoff Strategies
 * Different backoff algorithms for retries
 */
export class BackoffStrategies {
  /**
   * Calculate delay for attempt
   */
  static calculate(
    attempt: number,
    options: BackoffOptions = {}
  ): number {
    const {
      strategy = 'exponential',
      initialDelay = 1000,
      maxDelay = 30000,
      multiplier = 2,
      jitter = true,
    } = options;

    let delay: number;

    switch (strategy) {
      case 'linear':
        delay = initialDelay * attempt;
        break;
      case 'exponential':
        delay = initialDelay * Math.pow(multiplier, attempt - 1);
        break;
      case 'fibonacci':
        delay = initialDelay * this.fibonacci(attempt);
        break;
      case 'fixed':
      default:
        delay = initialDelay;
    }

    // Apply max delay cap
    delay = Math.min(delay, maxDelay);

    // Apply jitter (random variation)
    if (jitter) {
      const jitterAmount = delay * 0.1; // 10% jitter
      delay = delay + (Math.random() * 2 - 1) * jitterAmount;
    }

    return Math.max(0, Math.round(delay));
  }

  /**
   * Get Fibonacci number at index
   */
  private static fibonacci(n: number): number {
    if (n <= 1) return 1;
    let a = 1;
    let b = 1;
    for (let i = 2; i < n; i++) {
      const temp = a + b;
      a = b;
      b = temp;
    }
    return b;
  }

  /**
   * Create backoff iterator
   */
  static *create(
    maxAttempts: number = 10,
    options: BackoffOptions = {}
  ): Generator<number, void, unknown> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      yield this.calculate(attempt, options);
    }
  }
}
