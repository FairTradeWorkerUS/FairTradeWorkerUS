// Security Hardening - Rate Limiter
// v2.2.0-400K-CRUISE-CONTROL
// Prevents abuse with rate limiting

/**
 * Rate Limiter
 * Implements token bucket algorithm for rate limiting
 */
export class RateLimiter {
  private buckets: Map<string, TokenBucket> = new Map();

  /**
   * Check if request is allowed
   */
  async isAllowed(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
    const bucket = this.getOrCreateBucket(key, limit, windowMs);
    return bucket.consume();
  }

  /**
   * Get or create token bucket
   */
  private getOrCreateBucket(
    key: string,
    limit: number,
    windowMs: number
  ): TokenBucket {
    if (!this.buckets.has(key)) {
      this.buckets.set(
        key,
        new TokenBucket(limit, windowMs)
      );
    }

    return this.buckets.get(key)!;
  }

  /**
   * Reset rate limit for key
   */
  reset(key: string): void {
    this.buckets.delete(key);
  }

  /**
   * Get remaining tokens
   */
  getRemaining(key: string): number {
    const bucket = this.buckets.get(key);
    return bucket ? bucket.getRemaining() : 0;
  }
}

/**
 * Token Bucket
 * Implements token bucket algorithm
 */
class TokenBucket {
  private tokens: number;
  private lastRefill: number;
  private capacity: number;
  private refillRate: number; // tokens per millisecond

  constructor(capacity: number, windowMs: number) {
    this.capacity = capacity;
    this.tokens = capacity;
    this.lastRefill = Date.now();
    this.refillRate = capacity / windowMs;
  }

  /**
   * Consume token
   */
  consume(): { allowed: boolean; remaining: number; resetAt: number } {
    this.refill();

    if (this.tokens >= 1) {
      this.tokens -= 1;
      return {
        allowed: true,
        remaining: Math.floor(this.tokens),
        resetAt: this.lastRefill + (this.capacity / this.refillRate),
      };
    }

    return {
      allowed: false,
      remaining: 0,
      resetAt: this.lastRefill + (this.capacity / this.refillRate),
    };
  }

  /**
   * Refill tokens based on time passed
   */
  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const tokensToAdd = elapsed * this.refillRate;

    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }

  /**
   * Get remaining tokens
   */
  getRemaining(): number {
    this.refill();
    return Math.floor(this.tokens);
  }
}
