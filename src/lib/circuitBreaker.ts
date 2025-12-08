// Circuit Breaker Pattern Implementation
// Prevents cascading failures by opening circuit after threshold failures

export interface CircuitBreakerConfig {
  failureThreshold: number; // Number of failures before opening (default: 5)
  successThreshold: number; // Number of successes to close from half-open (default: 2)
  timeout: number; // Time in ms to wait before trying half-open (default: 30000)
  resetTimeout: number; // Time in ms before resetting failure count (default: 60000)
}

export type CircuitState = 'closed' | 'open' | 'half-open';

export class CircuitBreaker {
  private state: CircuitState = 'closed';
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime: number | null = null;
  private lastResetTime: number = Date.now();

  constructor(
    private name: string,
    private config: CircuitBreakerConfig = {
      failureThreshold: 5,
      successThreshold: 2,
      timeout: 30000,
      resetTimeout: 60000,
    }
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Check if we should reset failure count
    if (Date.now() - this.lastResetTime > this.config.resetTimeout) {
      this.failureCount = 0;
      this.lastResetTime = Date.now();
    }

    // Check circuit state
    if (this.state === 'open') {
      if (this.lastFailureTime && Date.now() - this.lastFailureTime > this.config.timeout) {
        this.state = 'half-open';
        this.successCount = 0;
      } else {
        throw new Error(`Circuit breaker "${this.name}" is OPEN`);
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;

    if (this.state === 'half-open') {
      this.successCount++;
      if (this.successCount >= this.config.successThreshold) {
        this.state = 'closed';
        this.successCount = 0;
      }
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.config.failureThreshold) {
      this.state = 'open';
    } else if (this.state === 'half-open') {
      // If we fail in half-open, immediately open again
      this.state = 'open';
      this.successCount = 0;
    }
  }

  getState(): CircuitState {
    return this.state;
  }

  reset(): void {
    this.state = 'closed';
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
    this.lastResetTime = Date.now();
  }
}

// Global circuit breaker instances for high-QPS endpoints
export const contractorMatchBreaker = new CircuitBreaker('contractor-match', {
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 30000,
  resetTimeout: 60000,
});

export const demandHeatmapBreaker = new CircuitBreaker('demand-heatmap', {
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 30000,
  resetTimeout: 60000,
});
