// Redis Example API Route
// GET /api/redis/example - Example of using Redis in API routes

import { NextRequest, NextResponse } from 'next/server';
import { redisOps } from '@/api/lib/redis';

export async function GET(request: NextRequest) {
  try {
    // Example: Get a value from Redis
    const result = await redisOps.get('example:item');
    
    return NextResponse.json(
      { 
        success: true,
        result: result || 'No value found',
        message: 'Redis connection successful'
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Redis example error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Redis operation failed'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, value, ttl } = body;

    if (!key || value === undefined) {
      return NextResponse.json(
        { error: 'Key and value are required' },
        { status: 400 }
      );
    }

    // Example: Set a value in Redis with optional TTL
    if (ttl) {
      await redisOps.set(key, String(value), { EX: ttl });
    } else {
      await redisOps.set(key, String(value));
    }

    return NextResponse.json(
      { 
        success: true,
        message: 'Value stored in Redis',
        key,
        value,
        ttl: ttl || 'no expiration'
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Redis POST error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

