// Instant Payout - Check Availability
// GET /api/payments/[id]/instant-payout/check

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const paymentId = params.id;

    // Verify payment belongs to user
    const { data: payment } = await supabaseAdmin!
      .from('payments')
      .select('user_id, status, stripe_payment_intent_id')
      .eq('id', paymentId)
      .single();

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    if (payment.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (payment.status !== 'completed') {
      return NextResponse.json({ available: false }, { status: 200 });
    }

    // Check if Stripe account supports instant payouts
    // In production, this would check Stripe Connect account capabilities
    // For now, we'll assume it's available if payment is completed
    const available = !!payment.stripe_payment_intent_id;

    return NextResponse.json({ available });
  } catch (error: any) {
    console.error('Instant payout check error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to check availability' },
      { status: 500 }
    );
  }
}

