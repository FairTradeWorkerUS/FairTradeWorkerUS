// Payments API: Create Subscription
// POST /api/payments/create-subscription - Create Stripe subscription for First Priority

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-11-17.clover',
});

// First Priority subscription price ID - set this in Stripe dashboard
const FIRST_PRIORITY_PRICE_ID = process.env.STRIPE_FIRST_PRIORITY_PRICE_ID || 'price_first_priority_monthly';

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
    const { paymentMethodId, territoryZip } = body;

    if (!paymentMethodId) {
      return NextResponse.json(
        { error: 'Payment method ID is required' },
        { status: 400 }
      );
    }

    if (!territoryZip) {
      return NextResponse.json(
        { error: 'Territory ZIP code is required' },
        { status: 400 }
      );
    }

    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment service not configured' },
        { status: 500 }
      );
    }

    // Get or create Stripe customer
    let customerId: string;
    
    // Check if user already has a Stripe customer ID
    const { data: existingUser } = await supabaseAdmin!
      .from('users')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single();

    if (existingUser?.stripe_customer_id) {
      customerId = existingUser.stripe_customer_id;
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      });
      customerId = customer.id;

      // Save customer ID to database
      await supabaseAdmin!.from('users').update({
        stripe_customer_id: customerId,
      }).eq('id', user.id);
    }

    // Attach payment method to customer
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });

    // Set as default payment method
    await stripe.customers.update(customerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });

    // Create subscription
    const subscriptionResponse = await stripe.subscriptions.create({
      customer: customerId,
      items: [
        {
          price: FIRST_PRIORITY_PRICE_ID,
        },
      ],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        userId: user.id,
        territoryZip,
        type: 'first_priority',
      },
    });

    const subscription = subscriptionResponse as unknown as Stripe.Subscription & { 
      current_period_end: number; 
      latest_invoice: Stripe.Invoice & { payment_intent?: Stripe.PaymentIntent | string } 
    };

    // Store subscription in database
    await supabaseAdmin!.from('subscriptions').insert({
      user_id: user.id,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customerId,
      status: subscription.status,
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      territory_zip: territoryZip,
      subscription_type: 'first_priority',
    });

    const invoice = subscription.latest_invoice;
    const paymentIntent = typeof invoice.payment_intent === 'object' && invoice.payment_intent !== null
      ? invoice.payment_intent as Stripe.PaymentIntent
      : null;

    return NextResponse.json(
      {
        subscriptionId: subscription.id,
        customerId,
        status: subscription.status,
        clientSecret: paymentIntent?.client_secret,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Create subscription error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create subscription' },
      { status: 500 }
    );
  }
}

