// Tests - Unit: Token Bucket
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { TokenBucket } from '@/lib/rate-limiting/token-bucket';

describe('Token Bucket', () => {
  let bucket: TokenBucket;

  beforeEach(() => {
    bucket = new TokenBucket({
      capacity: 10,
      refillRate: 1, // 1 token per second
    });
  });

  it('should consume tokens', () => {
    expect(bucket.consume(5)).toBe(true);
    expect(bucket.getAvailableTokens()).toBe(5);
  });

  it('should reject when insufficient tokens', () => {
    expect(bucket.consume(15)).toBe(false);
  });

  it('should refill tokens over time', async () => {
    bucket.consume(10);
    expect(bucket.getAvailableTokens()).toBe(0);

    // Wait for refill (simulated)
    await new Promise(resolve => setTimeout(resolve, 1100));
    expect(bucket.getAvailableTokens()).toBeGreaterThan(0);
  });

  it('should not exceed capacity', () => {
    bucket.reset();
    bucket.consume(5);
    
    // Simulate long wait (more than capacity)
    const now = Date.now();
    (bucket as any).lastRefill = now - 20000; // 20 seconds ago
    (bucket as any).refill();

    expect(bucket.getAvailableTokens()).toBeLessThanOrEqual(10);
  });
});
