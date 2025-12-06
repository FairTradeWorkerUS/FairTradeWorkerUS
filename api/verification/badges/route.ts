// Verification Badges API
// GET /api/verification/badges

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

    // Get verification badges
    const { data: badges } = await supabaseAdmin!
      .from('verification_badges')
      .select('*')
      .eq('contractor_id', contractorId)
      .order('verified_at', { ascending: false });

    // Format badges
    const formattedBadges = (badges || []).map((badge) => ({
      type: badge.badge_type,
      verifiedAt: new Date(badge.verified_at),
      expiresAt: badge.expires_at ? new Date(badge.expires_at) : undefined,
      verifiedBy: badge.verified_by,
    }));

    return NextResponse.json({
      badges: formattedBadges,
    });
  } catch (error: any) {
    console.error('Verification badges API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch badges' },
      { status: 500 }
    );
  }
}

