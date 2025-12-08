// Tests - Integration: Webhook Integration
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WebhookDelivery } from '@/lib/webhooks/webhook-delivery';

describe('Webhook Integration', () => {
  let webhookDelivery: WebhookDelivery;

  beforeEach(() => {
    webhookDelivery = new WebhookDelivery();
    vi.clearAllMocks();
  });

  it('should deliver webhook with retry on failure', async () => {
    let attemptCount = 0;
    global.fetch = vi.fn().mockImplementation(() => {
      attemptCount++;
      if (attemptCount < 2) {
        return Promise.reject(new Error('Network error'));
      }
      return Promise.resolve({
        ok: true,
        status: 200,
      });
    });

    const payload = {
      event: 'test.event',
      data: { test: 'data' },
      timestamp: Date.now(),
      id: crypto.randomUUID(),
    };

    const result = await webhookDelivery.deliver(payload, {
      url: 'https://example.com/webhook',
      maxRetries: 3,
      retryDelay: 10,
    });

    expect(result.success).toBe(true);
    expect(result.attempt).toBe(2);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('should fail after max retries', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Persistent error'));

    const payload = {
      event: 'test.event',
      data: {},
      timestamp: Date.now(),
      id: crypto.randomUUID(),
    };

    const result = await webhookDelivery.deliver(payload, {
      url: 'https://example.com/webhook',
      maxRetries: 2,
      retryDelay: 10,
    });

    expect(result.success).toBe(false);
    expect(result.attempt).toBe(2);
  });
});
