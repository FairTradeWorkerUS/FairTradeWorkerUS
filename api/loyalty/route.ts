// Homeowner Loyalty API
// GET /api/loyalty

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

export async function GET(request: NextRequest) {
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
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || user.id;

    // Get user's loyalty points
    const { data: userData } = await supabaseAdmin!
      .from('users')
      .select('loyalty_points, loyalty_points_earned_total')
      .eq('id', userId)
      .single();

    return NextResponse.json({
      points: userData?.loyalty_points || 0,
      totalEarned: userData?.loyalty_points_earned_total || 0,
    });
  } catch (error: any) {
    console.error('Loyalty API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch loyalty data' },
      { status: 500 }
    );
  }
}

