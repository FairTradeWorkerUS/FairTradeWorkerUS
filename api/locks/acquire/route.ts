// API - Lock Acquire Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Acquire distributed lock

import { NextRequest, NextResponse } from 'next/server';
import { DistributedLock } from '@/lib/locking/distributed-lock';

const lockManager = new DistributedLock();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, ttl, timeout } = body;

    if (!key) {
      return NextResponse.json(
        { error: 'key is required' },
        { status: 400 }
      );
    }

    const acquired = await lockManager.acquire(key, {
      ttl: ttl || 30000,
      timeout: timeout || 10000,
    });

    if (acquired) {
      return NextResponse.json({
        acquired: true,
        key,
      });
    }

    return NextResponse.json(
      { acquired: false, error: 'Failed to acquire lock' },
      { status: 409 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
