// Metrics API Endpoint
// POST /api/metrics - Receive client-side metrics events (fire-and-forget)

import { NextRequest, NextResponse } from 'next/server';
import { withRequestId, getRequestId } from '@/middleware/requestId';

interface MetricEvent {
  name: string;
  tags?: Record<string, string>;
  value?: number;
  timestamp: number;
}

interface MetricsRequest {
  events: MetricEvent[];
}

/**
 * Buffer raw body to avoid consumption bug
 */
async function bufferRawBody(request: Request): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) {
    throw new Error('No request body');
  }

  const chunks: Uint8Array[] = [];
  let done = false;

  while (!done) {
    const { value, done: streamDone } = await reader.read();
    done = streamDone;
    if (value) {
      chunks.push(value);
    }
  }

  const buffer = new Uint8Array(
    chunks.reduce((acc, chunk) => acc + chunk.length, 0)
  );
  
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.length;
  }

  return new TextDecoder().decode(buffer);
}

async function handleMetrics(request: NextRequest, requestId: string): Promise<Response> {
  try {
    // Fire-and-forget - don't block on processing
    // Parse body asynchronously
    const bodyText = await bufferRawBody(request);
    const body: MetricsRequest = JSON.parse(bodyText);

    if (!body.events || !Array.isArray(body.events)) {
      return NextResponse.json(
        { error: 'Invalid request: events array required' },
        { status: 400 }
      );
    }

    // Limit batch size
    const events = body.events.slice(0, 20);

    // Process asynchronously (don't await)
    processMetricsAsync(events, requestId).catch((error) => {
      console.error(`[${requestId}] Metrics processing error:`, error);
    });

    // Return immediately
    return NextResponse.json(
      { success: true, received: events.length },
      { status: 200 }
    );
  } catch (error: any) {
    // Silent failure for metrics - don't throw
    console.error('Metrics endpoint error:', error?.message);
    return NextResponse.json(
      { success: false, error: 'Failed to process metrics' },
      { status: 400 }
    );
  }
}

/**
 * Process metrics asynchronously
 * Store in database or log for aggregation
 */
async function processMetricsAsync(
  events: MetricEvent[],
  requestId: string
): Promise<void> {
  // TODO[patch]: Store in metrics table or send to analytics service
  // For now, log for development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${requestId}] Metrics batch:`, JSON.stringify(events, null, 2));
  }

  // In production, you would:
  // 1. Store in Supabase metrics table
  // 2. Send to analytics service (e.g., PostHog, Mixpanel)
  // 3. Aggregate for Grafana dashboards
}

export const POST = withRequestId(handleMetrics);
