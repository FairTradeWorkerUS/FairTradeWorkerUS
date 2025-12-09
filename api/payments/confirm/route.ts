// Payments API: Confirm Payment
// POST /api/payments/confirm - Confirm Stripe payment intent

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-11-17.clover',
});

export async function POST(request: NextRequest) {
  // Authentication required
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Rate limiting
  const ip = getClientIP(request);
  const rateLimit = await publicApiLimiter.limit(ip);
  if (!rateLimit.success) {
    return createRateLimitResponse(Math.ceil((rateLimit.reset - Date.now()) / 1000));
  }

  try {
    const body = await request.json();
    const { paymentIntentId, clientSecret } = body;

    if (!paymentIntentId) {
      return NextResponse.json(
        { error: 'Payment intent ID is required' },
        { status: 400 }
      );
    }

    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment service not configured' },
        { status: 500 }
      );
    }

    // Retrieve payment intent to verify it belongs to user
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    // Verify the payment intent metadata matches the user
    if (paymentIntent.metadata.userId !== user.id) {
      return NextResponse.json(
        { error: 'Payment intent does not belong to user' },
        { status: 403 }
      );
    }

    // If payment intent is already succeeded, return success
    if (paymentIntent.status === 'succeeded') {
      // Update payment record
      await supabaseAdmin!.from('payments')
        .update({ status: 'completed' })
        .eq('stripe_payment_intent_id', paymentIntentId);

      return NextResponse.json(
        { success: true },
        { status: 200 }
      );
    }

    // If payment intent requires action, return the status
    if (paymentIntent.status === 'requires_action' || paymentIntent.status === 'requires_payment_method') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Payment requires additional action',
          status: paymentIntent.status,
          clientSecret: paymentIntent.client_secret,
        },
        { status: 200 }
      );
    }

    // If payment failed
    if (paymentIntent.status === 'canceled' || paymentIntent.status === 'requires_payment_method') {
      await supabaseAdmin!.from('payments')
        .update({ status: 'failed' })
        .eq('stripe_payment_intent_id', paymentIntentId);

      return NextResponse.json(
        { 
          success: false, 
          error: `Payment ${paymentIntent.status}`,
        },
        { status: 200 }
      );
    }

    // Payment is processing
    return NextResponse.json(
      { 
        success: false, 
        error: 'Payment is processing',
        status: paymentIntent.status,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Confirm payment error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Failed to confirm payment' 
      },
      { status: 500 }
    );
  }
}

