// Integration Test: Escrow Release Idempotency
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Escrow Release Idempotency', () => {
  const testIdempotencyKey = crypto.randomUUID();

  it('should return 200 with identical body when same key used twice', async () => {
    const requestBody = {
      paymentId: 'pay_test_123',
      userId: 'user_test_123',
      amount: 1000,
    };

    // First request
    const response1 = await fetch('/api/escrow/release', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': testIdempotencyKey,
      },
      body: JSON.stringify(requestBody),
    });

    expect(response1.status).toBe(200);
    const body1 = await response1.json();

    // Second request with same key
    const response2 = await fetch('/api/escrow/release', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': testIdempotencyKey,
      },
      body: JSON.stringify(requestBody),
    });

    expect(response2.status).toBe(200);
    const body2 = await response2.json();

    // Should have idempotent flag
    expect(body2.idempotent).toBe(true);
    expect(body2.paymentId).toBe(body1.paymentId);
    expect(response2.headers.get('X-Idempotent-Replay')).toBe('true');
  });

  it('should reject request without idempotency key', async () => {
    const response = await fetch('/api/escrow/release', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentId: 'pay_test_123',
        userId: 'user_test_123',
        amount: 1000,
      }),
    });

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toContain('Idempotency-Key');
  });
});
