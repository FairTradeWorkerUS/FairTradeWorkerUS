// API - Rate Limit Check
// v2.2.0-400K-CRUISE-CONTROL
// Check rate limit status

import { NextRequest, NextResponse } from 'next/server';
import { TokenBucket } from '@/lib/rate-limiting/token-bucket';

// In-memory buckets (in production, use Redis)
const buckets = new Map<string, TokenBucket>();

function getBucket(identifier: string): TokenBucket {
  if (!buckets.has(identifier)) {
    buckets.set(identifier, new TokenBucket({
      capacity: 100,
      refillRate: 10, // 10 tokens per second
    }));
  }
  return buckets.get(identifier)!;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { identifier, tokens = 1 } = body;

    if (!identifier) {
      return NextResponse.json(
        { error: 'Identifier is required' },
        { status: 400 }
      );
    }

    const bucket = getBucket(identifier);
    const allowed = bucket.consume(tokens);
    const available = bucket.getAvailableTokens();

    return NextResponse.json({
      allowed,
      available,
      resetIn: allowed ? undefined : Math.ceil((tokens - available) / 10), // seconds
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
