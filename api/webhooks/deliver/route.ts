// API - Webhook Delivery Endpoint
// v2.2.0-400K-CRUISE-CONTROL

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { DataEncryptor } from '@/lib/encryption/data-encryption';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

const encryptor = new DataEncryptor();

export async function POST(request: NextRequest) {
  try {
    const { webhookId, eventType, entityId, payload } = await request.json();

    // Fetch webhook configuration
    const { data: webhook, error } = await supabase
      .from('webhooks')
      .select('*')
      .eq('id', webhookId)
      .single();

    if (error || !webhook || webhook.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Webhook not found or inactive' },
        { status: 404 }
      );
    }

    // Verify event type matches
    if (!webhook.events.includes(eventType)) {
      return NextResponse.json(
        { error: 'Event type not subscribed' },
        { status: 400 }
      );
    }

    // Create signed payload
    const timestamp = Date.now();
    const body = JSON.stringify(payload);
    const signature = await createSignature(body, webhook.secret, timestamp);

    // Deliver webhook
    const response = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Event': eventType,
        'X-Webhook-Signature': signature,
        'X-Webhook-Timestamp': timestamp.toString(),
        ...webhook.headers,
      },
      body,
    });

    // Update webhook status
    // Ensure count fields default to 0 if undefined/null
    const currentSuccessCount = webhook.success_count ?? 0;
    const currentFailureCount = webhook.failure_count ?? 0;

    await supabase
      .from('webhooks')
      .update({
        last_triggered_at: new Date().toISOString(),
        last_success_at: response.ok ? new Date().toISOString() : undefined,
        last_error_at: response.ok ? undefined : new Date().toISOString(),
        last_error_message: response.ok ? undefined : await response.text(),
        success_count: response.ok ? currentSuccessCount + 1 : currentSuccessCount,
        failure_count: response.ok ? currentFailureCount : currentFailureCount + 1,
      })
      .eq('id', webhookId);

    return NextResponse.json({
      success: response.ok,
      statusCode: response.status,
      delivered: true,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

/**
 * Create webhook signature
 */
async function createSignature(body: string, secret: string, timestamp: number): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${timestamp}.${body}`);
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, data);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
