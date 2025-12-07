// Redis Item API Route
// GET /api/redis/item - Fetch item from Redis
// POST /api/redis/item - Store item in Redis

import { NextRequest, NextResponse } from 'next/server';
import { redisOps } from '@/api/lib/redis';

export async function GET(request: NextRequest) {
  try {
    // Fetch data from Redis
    const result = await redisOps.get('item');
    
    // Return the result in the response
    return NextResponse.json(
      { result: result || null },
      { status: 200 }
    );
  } catch (error) {
    console.error('Redis GET error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to fetch from Redis'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { value, ttl } = body;

    if (value === undefined) {
      return NextResponse.json(
        { error: 'Value is required' },
        { status: 400 }
      );
    }

    // Store data in Redis
    if (ttl) {
      await redisOps.set('item', String(value), { EX: ttl });
    } else {
      await redisOps.set('item', String(value));
    }

    return NextResponse.json(
      { 
        success: true,
        message: 'Item stored in Redis',
        value,
        ttl: ttl || 'no expiration'
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Redis POST error:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to store in Redis'
      },
      { status: 500 }
    );
  }
}

