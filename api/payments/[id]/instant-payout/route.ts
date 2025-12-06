// Instant Payout - Select Option
// POST /api/payments/[id]/instant-payout

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
});

export async function POST(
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
    const { instant } = await request.json();
    const paymentId = params.id;

    // Verify payment belongs to user
    const { data: payment } = await supabaseAdmin!
      .from('payments')
      .select('user_id, amount, status, stripe_payment_intent_id, stripe_customer_id')
      .eq('id', paymentId)
      .single();

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    if (payment.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (payment.status !== 'completed') {
      return NextResponse.json(
        { error: 'Payment must be completed first' },
        { status: 400 }
      );
    }

    const instantFee = 4.00; // $4 flat fee

    if (instant) {
      // Process instant payout via Stripe
      // In production, this would use Stripe Connect instant payouts
      // For now, we'll mark it in the database
      
      await supabaseAdmin!
        .from('payments')
        .update({
          payout_speed: 'instant',
          instant_payout_fee_cents: Math.round(instantFee * 100),
          updated_at: new Date().toISOString(),
        })
        .eq('id', paymentId);

      // Log analytics
      await supabaseAdmin!.from('analytics').insert({
        event_type: 'instant_payout_selected',
        user_id: user.id,
        metadata: {
          paymentId,
          fee: instantFee,
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Instant payout initiated',
        estimatedArrival: '30 minutes',
      });
    } else {
      // Standard payout (default)
      await supabaseAdmin!
        .from('payments')
        .update({
          payout_speed: 'standard',
          updated_at: new Date().toISOString(),
        })
        .eq('id', paymentId);

      return NextResponse.json({
        success: true,
        message: 'Standard payout selected',
      });
    }
  } catch (error: any) {
    console.error('Instant payout error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process payout selection' },
      { status: 500 }
    );
  }
}

