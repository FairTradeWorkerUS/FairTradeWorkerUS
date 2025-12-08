// API - Webhook Test Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Test webhook delivery

import { NextRequest, NextResponse } from 'next/server';
import { WebhookDelivery } from '@/lib/webhooks/webhook-delivery';

const webhookDelivery = new WebhookDelivery();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, event, data, secret } = body;

    if (!url || !event) {
      return NextResponse.json(
        { error: 'URL and event are required' },
        { status: 400 }
      );
    }

    const payload = {
      event,
      data: data || {},
      timestamp: Date.now(),
      id: crypto.randomUUID(),
    };

    const result = await webhookDelivery.deliver(payload, {
      url,
      secret,
      maxRetries: 3,
      timeout: 5000,
    });

    return NextResponse.json({
      success: result.success,
      attempt: result.attempt,
      error: result.error,
      payload,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
