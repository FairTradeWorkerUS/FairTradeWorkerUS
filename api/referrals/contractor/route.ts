// Contractor Referral API
// GET /api/referrals/contractor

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
    const contractorId = searchParams.get('contractorId') || user.id;

    // Generate referral link
    const referralLink = `${process.env.NEXT_PUBLIC_APP_URL || 'https://fairtradeworker.com'}/signup?ref=${contractorId}`;

    // Get referrals made by this contractor
    const { data: referrals } = await supabaseAdmin!
      .from('users')
      .select('id, name, created_at, contractor_referrer_id, referral_bonus_earned_cents')
      .eq('contractor_referrer_id', contractorId);

    // Get total earned
    const { data: referrer } = await supabaseAdmin!
      .from('users')
      .select('referral_bonus_earned_cents')
      .eq('id', contractorId)
      .single();

    // Format referrals with status
    const formattedReferrals = await Promise.all(
      (referrals || []).map(async (ref) => {
        // Check if they've completed 5 jobs
        const { data: jobs } = await supabaseAdmin!
          .from('jobs')
          .select('id, status')
          .eq('contractor_id', ref.id)
          .eq('status', 'completed');

        const jobsCompleted = jobs?.length || 0;
        const bonusPaid = ref.referral_bonus_earned_cents ? ref.referral_bonus_earned_cents / 100 : 0;

        let status: 'signed_up' | 'active' | 'bonus_paid' = 'signed_up';
        if (bonusPaid > 0) {
          status = 'bonus_paid';
        } else if (jobsCompleted >= 5) {
          status = 'active';
        }

        return {
          id: ref.id,
          contractorName: ref.name,
          status,
          jobsCompleted,
          bonusPaid: bonusPaid > 0 ? bonusPaid : undefined,
          bonusPaidAt: bonusPaid > 0 ? ref.created_at : undefined,
          signedUpAt: new Date(ref.created_at),
        };
      })
    );

    return NextResponse.json({
      referralLink,
      referrals: formattedReferrals,
      totalEarned: (referrer?.referral_bonus_earned_cents || 0) / 100,
    });
  } catch (error: any) {
    console.error('Referral API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch referral data' },
      { status: 500 }
    );
  }
}

