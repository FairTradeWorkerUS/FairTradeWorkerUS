// Streak Tracker API
// GET /api/streaks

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
    const contractorId = searchParams.get('contractorId');

    if (!contractorId) {
      return NextResponse.json(
        { error: 'Contractor ID is required' },
        { status: 400 }
      );
    }

    // Get all streaks for contractor
    const { data: streaks } = await supabaseAdmin!
      .from('streaks')
      .select('*')
      .eq('contractor_id', contractorId);

    // Format streaks
    const formattedStreaks = (streaks || []).map((streak) => ({
      type: streak.streak_type,
      currentCount: streak.current_count,
      bestCount: streak.best_count,
      lastUpdated: new Date(streak.last_updated),
    }));

    return NextResponse.json({
      streaks: formattedStreaks,
    });
  } catch (error: any) {
    console.error('Streaks API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch streaks' },
      { status: 500 }
    );
  }
}

