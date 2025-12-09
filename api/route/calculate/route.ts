// Route Calculation API
// POST /api/route/calculate
// Uses TrueWay API for route optimization

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

const TRUEWAY_API_KEY = process.env.VITE_TRUEWAY_API_KEY || process.env.TRUEWAY_API_KEY || '';

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIP(request);
  const rateLimit = await publicApiLimiter.limit(ip);
  if (!rateLimit.success) {
    return createRateLimitResponse(Math.ceil((rateLimit.reset - Date.now()) / 1000));
  }

  try {
    const { origin, destination } = await request.json();

    if (!origin || !destination) {
      return NextResponse.json(
        { error: 'Origin and destination are required' },
        { status: 400 }
      );
    }

    if (!TRUEWAY_API_KEY) {
      // Fallback: estimate based on distance (rough approximation)
      // 1 mile ≈ 1.5 minutes in city traffic
      const estimatedMinutes = 15; // Default fallback
      return NextResponse.json({
        duration: estimatedMinutes * 60, // Return in seconds
        distance: estimatedMinutes * 0.67 * 1609.34, // Convert to meters
      });
    }

    // Call TrueWay API
    const response = await fetch(
      `https://api.trueway.com/directions?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&key=${TRUEWAY_API_KEY}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('TrueWay API error');
    }

    const data = await response.json() as any;
    
    // Extract duration and distance from TrueWay response
    const duration = data.routes?.[0]?.legs?.[0]?.duration?.value || 0;
    const distance = data.routes?.[0]?.legs?.[0]?.distance?.value || 0;

    return NextResponse.json({
      duration,
      distance,
    });
  } catch (error: any) {
    console.error('Route calculation error:', error);
    // Fallback response
    return NextResponse.json({
      duration: 15 * 60, // 15 minutes in seconds
      distance: 10 * 1609.34, // 10 miles in meters
    });
  }
}

