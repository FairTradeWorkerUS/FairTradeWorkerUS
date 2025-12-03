import { intelligenceDB } from './intelligence-db';
import type { APIKey } from '@/types/intelligence-api';

export interface Webhook {
  id: string;
  apiKeyId: string;
  url: string;
  events: WebhookEvent[];
  secret: string;
  status: 'active' | 'paused' | 'failed';
  lastTriggered?: Date;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type WebhookEvent =
  | 'storm.alert'
  | 'demand.spike'
  | 'job.posted'
  | 'bid.submitted'
  | 'job.completed'
  | 'payment.received'
  | 'api.limit.exceeded'
  | 'learning.accuracy.improved';

export interface WebhookPayload {
  event: WebhookEvent;
  timestamp: string;
  data: Record<string, any>;
  apiKeyId: string;
}

const WEBHOOKS_KEY = 'intelligence-webhooks';

export class WebhookService {
  /**
   * Create a new webhook
   */
  static async createWebhook(
    apiKeyId: string,
    url: string,
    events: WebhookEvent[]
  ): Promise<Webhook> {
    const webhook: Webhook = {
      id: `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      apiKeyId,
      url,
      events,
      secret: this.generateSecret(),
      status: 'active',
      failureCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const allWebhooks = await this.getAllWebhooks();
    allWebhooks.push(webhook);
    await window.spark.kv.set(WEBHOOKS_KEY, allWebhooks);

    return webhook;
  }

  /**
   * Get all webhooks for an API key
   */
  static async getWebhooks(apiKeyId: string): Promise<Webhook[]> {
    const allWebhooks = await this.getAllWebhooks();
    return allWebhooks.filter(w => w.apiKeyId === apiKeyId && w.status !== 'failed');
  }

  /**
   * Update webhook
   */
  static async updateWebhook(webhookId: string, updates: Partial<Webhook>): Promise<Webhook | null> {
    const allWebhooks = await this.getAllWebhooks();
    const index = allWebhooks.findIndex(w => w.id === webhookId);
    
    if (index === -1) return null;

    allWebhooks[index] = {
      ...allWebhooks[index],
      ...updates,
      updatedAt: new Date(),
    };

    await window.spark.kv.set(WEBHOOKS_KEY, allWebhooks);
    return allWebhooks[index];
  }

  /**
   * Delete webhook
   */
  static async deleteWebhook(webhookId: string): Promise<boolean> {
    const allWebhooks = await this.getAllWebhooks();
    const filtered = allWebhooks.filter(w => w.id !== webhookId);
    
    if (filtered.length === allWebhooks.length) return false;

    await window.spark.kv.set(WEBHOOKS_KEY, filtered);
    return true;
  }

  /**
   * Trigger webhook for an event
   */
  static async triggerWebhook(
    event: WebhookEvent,
    data: Record<string, any>,
    apiKeyId?: string
  ): Promise<void> {
    const allWebhooks = await this.getAllWebhooks();
    const relevantWebhooks = allWebhooks.filter(w => {
      if (w.status !== 'active') return false;
      if (apiKeyId && w.apiKeyId !== apiKeyId) return false;
      return w.events.includes(event);
    });

    const payload: WebhookPayload = {
      event,
      timestamp: new Date().toISOString(),
      data,
      apiKeyId: apiKeyId || '',
    };

    // Trigger all relevant webhooks
    for (const webhook of relevantWebhooks) {
      try {
        await this.sendWebhook(webhook, payload);
        await this.updateWebhook(webhook.id, {
          lastTriggered: new Date(),
          failureCount: 0,
        });
      } catch (error) {
        console.error(`Webhook ${webhook.id} failed:`, error);
        const newFailureCount = webhook.failureCount + 1;
        await this.updateWebhook(webhook.id, {
          failureCount: newFailureCount,
          status: newFailureCount >= 5 ? 'failed' : 'active',
        });
      }
    }
  }

  /**
   * Send webhook HTTP request
   */
  private static async sendWebhook(webhook: Webhook, payload: WebhookPayload): Promise<void> {
    const signature = this.generateSignature(JSON.stringify(payload), webhook.secret);

    const response = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Event': payload.event,
        'X-Webhook-Id': webhook.id,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Webhook returned ${response.status}`);
    }
  }

  /**
   * Generate webhook signature
   */
  private static generateSignature(payload: string, secret: string): string {
    // Simple HMAC-SHA256 signature (in production, use crypto.subtle)
    const encoder = new TextEncoder();
    const data = encoder.encode(payload + secret);
    // This is a simplified version - in production use proper HMAC
    return btoa(String.fromCharCode(...data)).substring(0, 64);
  }

  /**
   * Generate webhook secret
   */
  private static generateSecret(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return secret;
  }

  /**
   * Get all webhooks
   */
  private static async getAllWebhooks(): Promise<Webhook[]> {
    return await window.spark.kv.get<Webhook[]>(WEBHOOKS_KEY) || [];
  }

  /**
   * Verify webhook signature
   */
  static verifySignature(payload: string, signature: string, secret: string): boolean {
    const expectedSignature = this.generateSignature(payload, secret);
    return signature === expectedSignature;
  }
}

// Helper function to trigger webhooks from API endpoints
export async function triggerWebhookForEvent(
  event: WebhookEvent,
  data: Record<string, any>,
  apiKeyId?: string
): Promise<void> {
  await WebhookService.triggerWebhook(event, data, apiKeyId);
}

