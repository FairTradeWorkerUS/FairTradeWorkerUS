// Enterprise CRM - Webhook Delivery
// v2.2.0-400K-CRUISE-CONTROL
// Reliable webhook delivery with retries

export interface WebhookPayload {
  event: string;
  data: any;
  timestamp: number;
  id: string;
}

export interface WebhookDeliveryOptions {
  url: string;
  secret?: string;
  timeout?: number;
  maxRetries?: number;
  retryDelay?: number;
}

/**
 * Webhook Delivery Service
 * Delivers webhooks with retry logic and signature verification
 */
export class WebhookDelivery {
  /**
   * Deliver webhook
   */
  async deliver(
    payload: WebhookPayload,
    options: WebhookDeliveryOptions
  ): Promise<{ success: boolean; attempt: number; error?: string }> {
    const {
      url,
      secret,
      timeout = 5000,
      maxRetries = 3,
      retryDelay = 1000,
    } = options;

    let attempt = 0;
    let lastError: Error | null = null;

    while (attempt < maxRetries) {
      attempt++;

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Webhook-Event': payload.event,
          'X-Webhook-Id': payload.id,
          'X-Webhook-Timestamp': payload.timestamp.toString(),
        };

        // Add signature if secret provided
        if (secret) {
          const signature = await this.generateSignature(payload, secret);
          headers['X-Webhook-Signature'] = signature;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload.data),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          return { success: true, attempt };
        }

        lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
      } catch (error: any) {
        lastError = error;
      }

      // Wait before retry (exponential backoff)
      if (attempt < maxRetries) {
        const delay = retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    return {
      success: false,
      attempt,
      error: lastError?.message || 'Unknown error',
    };
  }

  /**
   * Generate webhook signature
   */
  private async generateSignature(payload: WebhookPayload, secret: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = `${payload.id}.${payload.timestamp}.${JSON.stringify(payload.data)}`;
    const keyBuffer = encoder.encode(secret);
    const dataBuffer = encoder.encode(data);

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBuffer,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', cryptoKey, dataBuffer);
    const hashArray = Array.from(new Uint8Array(signature));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Verify webhook signature
   */
  async verifySignature(
    payload: WebhookPayload,
    signature: string,
    secret: string
  ): Promise<boolean> {
    const computed = await this.generateSignature(payload, secret);
    return computed === signature;
  }
}
