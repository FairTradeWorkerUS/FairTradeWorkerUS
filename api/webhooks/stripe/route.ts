// Stripe Webhook Handler
// POST /api/webhooks/stripe - Handle Stripe webhook events
// Patch v2.0.1: Added bufferRawBody and timestamp verification

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/api/lib/db';
import { withRequestId, getRequestId } from '@/middleware/requestId';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-11-17.clover',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
const MAX_EVENT_AGE_SECONDS = 300; // 5 minutes

/**
 * Buffer raw body to avoid consumption bug
 */
async function bufferRawBody(request: Request): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) {
    throw new Error('No request body');
  }

  const chunks: Uint8Array[] = [];
  let done = false;

  while (!done) {
    const { value, done: streamDone } = await reader.read();
    done = streamDone;
    if (value) {
      chunks.push(value);
    }
  }

  const buffer = new Uint8Array(
    chunks.reduce((acc, chunk) => acc + chunk.length, 0)
  );
  
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.length;
  }

  return new TextDecoder().decode(buffer);
}

/**
 * Verify event timestamp - reject events older than threshold
 */
function verifyEventTimestamp(eventCreated: number, thresholdSeconds: number): boolean {
  const now = Math.floor(Date.now() / 1000);
  const age = now - eventCreated;
  return age <= thresholdSeconds;
}

async function handleWebhook(request: NextRequest, requestId: string): Promise<Response> {
  try {
    // Buffer raw body to avoid consumption bug
    const body = await bufferRawBody(request);
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error(`[${requestId}] Webhook signature verification failed:`, err.message);
      return NextResponse.json(
        { error: `Webhook Error: ${err.message}` },
        { status: 400 }
      );
    }

    // Verify event timestamp - reject events older than 5 minutes
    const eventTimestamp = typeof event.created === 'number' 
      ? event.created 
      : Math.floor(new Date(event.created).getTime() / 1000);

    if (!verifyEventTimestamp(eventTimestamp, MAX_EVENT_AGE_SECONDS)) {
      const age = Math.floor(Date.now() / 1000) - eventTimestamp;
      console.warn(`[${requestId}] Rejecting old Stripe event: ${event.id}, age: ${age}s`);
      // Return 400 (not 500) so Stripe will retry with fresh payload
      return NextResponse.json(
        { error: `Event too old: ${age} seconds (max: ${MAX_EVENT_AGE_SECONDS}s)` },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent & { 
          current_period_end?: number;
          subscription?: string | Stripe.Subscription;
        };
        
        // Update payment status in database
        const { data: payment } = await supabaseAdmin!.from('payments')
          .update({ status: 'completed' })
          .eq('stripe_payment_intent_id', paymentIntent.id)
          .select()
          .single();

        console.log('Payment succeeded:', paymentIntent.id);

        // Check if this triggers a referral reward (first paid job)
        if (payment && payment.metadata?.job_id) {
          try {
            // Get job details
            const { data: job } = await supabaseAdmin!
              .from('jobs')
              .select('id, homeowner_id, contractor_id, status')
              .eq('id', payment.metadata.job_id)
              .single();

            if (job && job.status === 'completed') {
              // Check if this is homeowner's first paid job
              if (job.homeowner_id) {
                const { data: existingPaidJobs } = await supabaseAdmin!
                  .from('jobs')
                  .select('id')
                  .eq('homeowner_id', job.homeowner_id)
                  .eq('status', 'completed')
                  .neq('id', job.id)
                  .limit(1);

                // Check if there's a referral for this user
                const { data: referral } = await supabaseAdmin!
                  .from('referrals')
                  .select('id, referrer_id, reward_type, status')
                  .eq('referee_id', job.homeowner_id)
                  .eq('status', 'pending')
                  .single();

                // If no other paid jobs AND referral exists, trigger reward
                if (existingPaidJobs?.length === 0 && referral) {
                  // Get user role to determine reward type
                  const { data: user } = await supabaseAdmin!
                    .from('users')
                    .select('role')
                    .eq('id', job.homeowner_id)
                    .single();

                  const rewardType = user?.role === 'contractor' ? 'contractor' : 'homeowner';
                  const rewardAmount = rewardType === 'contractor' ? 100 : 50;

                  // Update referral status
                  await supabaseAdmin!
                    .from('referrals')
                    .update({
                      status: 'completed',
                      reward_type: rewardType,
                      reward_amount: rewardAmount,
                      first_job_id: job.id,
                      completed_at: new Date().toISOString(),
                    })
                    .eq('id', referral.id);

                  // Trigger Domino's reward function
                  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
                  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

                  if (supabaseUrl && supabaseServiceKey) {
                    await fetch(`${supabaseUrl}/functions/v1/trigger-weird-pizza`, {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${supabaseServiceKey}`,
                      },
                      body: JSON.stringify({
                        referral_id: referral.id,
                        job_id: job.id,
                        referrer_id: referral.referrer_id,
                        reward_type: rewardType,
                        reward_amount: rewardAmount,
                      }),
                    }).catch((err) => {
                      console.error('Failed to trigger DoorDash pizza reward:', err);
                    });
                  }
                }
              }

              // Similar check for contractor's first paid job
              if (job.contractor_id) {
                const { data: existingPaidJobs } = await supabaseAdmin!
                  .from('jobs')
                  .select('id')
                  .eq('contractor_id', job.contractor_id)
                  .eq('status', 'completed')
                  .neq('id', job.id)
                  .limit(1);

                const { data: referral } = await supabaseAdmin!
                  .from('referrals')
                  .select('id, referrer_id, reward_type, status')
                  .eq('referee_id', job.contractor_id)
                  .eq('status', 'pending')
                  .single();

                if (existingPaidJobs?.length === 0 && referral) {
                  const rewardType = 'contractor';
                  const rewardAmount = 100;

                  await supabaseAdmin!
                    .from('referrals')
                    .update({
                      status: 'completed',
                      reward_type: rewardType,
                      reward_amount: rewardAmount,
                      first_job_id: job.id,
                      completed_at: new Date().toISOString(),
                    })
                    .eq('id', referral.id);

                  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
                  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

                  if (supabaseUrl && supabaseServiceKey) {
                    await fetch(`${supabaseUrl}/functions/v1/trigger-weird-pizza`, {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${supabaseServiceKey}`,
                      },
                      body: JSON.stringify({
                        referral_id: referral.id,
                        job_id: job.id,
                        referrer_id: referral.referrer_id,
                        reward_type: rewardType,
                        reward_amount: rewardAmount,
                      }),
                    }).catch((err) => {
                      console.error('Failed to trigger DoorDash pizza reward:', err);
                    });
                  }
                }
              }
            }
          } catch (error) {
            console.error('Error processing referral reward:', error);
            // Don't fail the webhook if referral processing fails
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        // Update payment status in database
        await supabaseAdmin!.from('payments')
          .update({ status: 'failed' })
          .eq('stripe_payment_intent_id', paymentIntent.id);

        console.log('Payment failed:', paymentIntent.id);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription & { current_period_end: number };
        
        // Update subscription in database
        await supabaseAdmin!.from('subscriptions')
          .update({
            status: subscription.status,
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        console.log('Subscription updated:', subscription.id, subscription.status);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        
        // Mark subscription as canceled
        await supabaseAdmin!.from('subscriptions')
          .update({ status: 'canceled' })
          .eq('stripe_subscription_id', subscription.id);

        // Downgrade territory to Second Priority
        const { data: subData } = await supabaseAdmin!
          .from('subscriptions')
          .select('user_id, territory_zip')
          .eq('stripe_subscription_id', subscription.id)
          .single();

        if (subData) {
          // Update territory priority status
          await supabaseAdmin!.from('territories')
            .update({ priority_status: 'second_priority' })
            .eq('zip_code', subData.territory_zip)
            .eq('owner_id', subData.user_id);
        }

        console.log('Subscription canceled:', subscription.id);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice & { subscription?: string | Stripe.Subscription };
        
        if (invoice.subscription) {
          // Subscription payment succeeded
          const subscriptionId = typeof invoice.subscription === 'string' 
            ? invoice.subscription 
            : (invoice.subscription as any)?.id || invoice.subscription;
          await supabaseAdmin!.from('subscriptions')
            .update({ status: 'active' })
            .eq('stripe_subscription_id', subscriptionId);
        }
        
        console.log('Invoice payment succeeded:', invoice.id);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice & { subscription?: string | Stripe.Subscription };
        
        if (invoice.subscription) {
          // Subscription payment failed
          const subscriptionId = typeof invoice.subscription === 'string' 
            ? invoice.subscription 
            : (invoice.subscription as any)?.id || invoice.subscription;
          await supabaseAdmin!.from('subscriptions')
            .update({ status: 'past_due' })
            .eq('stripe_subscription_id', subscriptionId);
        }
        
        console.log('Invoice payment failed:', invoice.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error: any) {
    console.error(`[${requestId}] Webhook error:`, error);
    return NextResponse.json(
      { error: error.message || 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

export const POST = withRequestId(handleWebhook);

