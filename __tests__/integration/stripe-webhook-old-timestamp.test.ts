// Integration Test: Stripe Webhook Timestamp Verification
import { describe, it, expect, vi } from 'vitest';

describe('Stripe Webhook Old Timestamp', () => {
  it('should return 400 (not 500) for events older than 5 minutes', async () => {
    // Create mock Stripe event with old timestamp (10 minutes ago)
    const oldTimestamp = Math.floor(Date.now() / 1000) - 600; // 10 minutes ago
    const mockEvent = {
      id: 'evt_test_old',
      type: 'payment_intent.succeeded',
      created: oldTimestamp,
      data: {
        object: {
          id: 'pi_test_123',
        },
      },
    };

    // Mock Stripe signature verification to succeed
    // (In real test, you'd use Stripe webhook signing)

    const response = await fetch('/api/webhooks/stripe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': 'mock_signature',
      },
      body: JSON.stringify(mockEvent),
    });

    // Should return 400 (not 500) so Stripe will retry
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toContain('too old');
    
    // Verify no DB side-effects occurred
    // (In real test, check that payment status wasn't updated)
  });

  it('should accept events within 5 minute window', async () => {
    const recentTimestamp = Math.floor(Date.now() / 1000) - 60; // 1 minute ago
    const mockEvent = {
      id: 'evt_test_recent',
      type: 'payment_intent.succeeded',
      created: recentTimestamp,
      data: {
        object: {
          id: 'pi_test_123',
        },
      },
    };

    const response = await fetch('/api/webhooks/stripe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': 'mock_signature',
      },
      body: JSON.stringify(mockEvent),
    });

    // Should not be rejected for timestamp (may fail signature, but not timestamp)
    expect(response.status).not.toBe(400); // Not rejected for timestamp
  });
});
