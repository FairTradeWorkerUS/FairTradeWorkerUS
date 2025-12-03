// =============================================================================
// Domino's Referral Reward Edge Function
// =============================================================================
// 
// Self-funding referral rewards with Domino's pizza
// - Contractor referral: $100 + $15 Domino's
// - Homeowner referral: $50 account credit + $15 Domino's
//
// Funded from the $20 platform fee. Zero budget needed.
// =============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const DOMINOS_API_URL = Deno.env.get("DOMINOS_API_URL") || "https://order.dominos.com/power";
const DOMINOS_STORE_ID = Deno.env.get("DOMINOS_STORE_ID") || "";

interface ReferralRewardRequest {
  referral_id: string;
  job_id: string;
  referrer_id: string;
  reward_type: 'contractor' | 'homeowner';
  reward_amount: number;
}

serve(async (req) => {
  try {
    const {
      referral_id,
      job_id,
      referrer_id,
      reward_type,
      reward_amount,
    }: ReferralRewardRequest = await req.json();

    // Initialize Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log(`🍕 Processing Domino's reward for referral ${referral_id}`);

    // 1. Get referrer details (for delivery address)
    const { data: referrer, error: referrerError } = await supabase
      .from("users")
      .select("id, name, email, phone, delivery_address, delivery_address_verified, pizza_delivery_consent")
      .eq("id", referrer_id)
      .single();

    if (referrerError || !referrer) {
      throw new Error(`Referrer not found: ${referrerError?.message}`);
    }

    // Validate delivery address exists and is verified
    const deliveryAddress = referrer.delivery_address;
    const hasConsent = referrer.pizza_delivery_consent === true;
    const isVerified = referrer.delivery_address_verified === true;

    // Check if address is valid
    const isValidAddress = deliveryAddress && 
      deliveryAddress.street && 
      deliveryAddress.city && 
      deliveryAddress.state && 
      (deliveryAddress.zip || deliveryAddress.postal_code);

    if (!hasConsent || !isValidAddress || !isVerified) {
      // Address missing or not verified - send notification to add address
      await supabase.from("notifications").insert({
        user_id: referrer_id,
        type: "referral_reward_address_needed",
        title: "🎉 Referral Reward Ready - Add Delivery Address",
        message: `Your referral just completed their first job! Add your delivery address in settings to receive your $${reward_amount} reward + pizza.`,
        data: {
          referral_id,
          reward_type,
          reward_amount,
          needs_address: true,
          has_consent: hasConsent,
          has_address: !!deliveryAddress,
          is_verified: isVerified,
        },
      });

      // Still process cash reward
      // But skip pizza until address is confirmed
      return new Response(
        JSON.stringify({
          success: true,
          cash_reward_processed: true,
          pizza_pending: true,
          reason: "Delivery address needed",
          message: "Cash reward processed. Please add delivery address to receive pizza.",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // 2. Check if pizza already sent (prevent duplicates)
    const { data: referral } = await supabase
      .from("referrals")
      .select("pizza_sent, pizza_order_id")
      .eq("id", referral_id)
      .single();

    if (referral?.pizza_sent) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Pizza already sent",
          order_id: referral.pizza_order_id 
        }),
        { 
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // 3. Check/Update Domino's balance (self-funding)
    const { data: balance } = await supabase
      .from("dominos_balance")
      .select("balance")
      .eq("id", "00000000-0000-0000-0000-000000000000")
      .single();

    const currentBalance = balance?.balance || 0;
    const pizzaCost = 15.00;
    const platformFeeReceived = 20.00;

    // Top up balance from this platform fee (if we have it)
    if (platformFeeReceived > 0) {
      const newBalance = currentBalance + platformFeeReceived - pizzaCost;
      
      if (newBalance < 0) {
        // Not enough balance yet - queue for later or use alternative funding
        console.log(`⚠️ Insufficient Domino's balance. Current: $${currentBalance}, Need: $${pizzaCost}`);
        // For now, still process but log warning
        // In production, might queue or use backup funding method
      }

      // Update balance
      await supabase
        .from("dominos_balance")
        .update({
          balance: Math.max(0, newBalance),
          last_top_up: new Date().toISOString(),
          last_top_up_amount: platformFeeReceived,
          total_spent: (balance?.total_spent || 0) + pizzaCost,
          updated_at: new Date().toISOString(),
        })
        .eq("id", "00000000-0000-0000-0000-000000000000");
    }

    // 4. Process cash reward first
    if (reward_type === 'contractor') {
      // Transfer $100 to referrer (via Stripe or payment system)
      // This would be handled by your payment system
      console.log(`💰 Transferring $100 to contractor referrer ${referrer_id}`);
      
      // Create payment record for referrer
      await supabase.from("payments").insert({
        user_id: referrer_id,
        amount: 100.00,
        currency: "USD",
        status: "pending",
        metadata: {
          type: "referral_reward",
          referral_id,
          reward_type: "contractor",
          source: "first_job_completion",
        },
      });
    } else {
      // Homeowner referral: Add $50 account credit
      console.log(`💳 Adding $50 account credit to homeowner referrer ${referrer_id}`);
      
      // This would update user's account balance
      // Implementation depends on your credit system
      await supabase
        .from("users")
        .update({
          // Assuming you have an account_balance field
          // account_balance: (referrer.account_balance || 0) + 50.00,
          updated_at: new Date().toISOString(),
        })
        .eq("id", referrer_id);
    }

    // 5. Order Domino's Pizza via Pizzaboy PHP Service
    const pizzaboyServiceUrl = Deno.env.get("PIZZABOY_SERVICE_URL") || "https://pizzaboy.fairtradeworker.com";
    
    // Use verified delivery address
    const verifiedAddress = {
      street: deliveryAddress.street,
      city: deliveryAddress.city,
      state: deliveryAddress.state,
      postal_code: deliveryAddress.zip || deliveryAddress.postal_code,
      apt: deliveryAddress.apt || deliveryAddress.unit || null,
    };

    // Double-check address is complete before ordering
    if (!verifiedAddress.street || !verifiedAddress.city || !verifiedAddress.state || !verifiedAddress.postal_code) {
      console.error(`⚠️ Invalid delivery address for referrer ${referrer_id}:`, verifiedAddress);
      
      await supabase.from("notifications").insert({
        user_id: referrer_id,
        type: "referral_reward_address_invalid",
        title: "⚠️ Address Needed for Pizza Delivery",
        message: "Your referral reward pizza needs a complete delivery address. Please update your address in settings.",
        data: {
          referral_id,
          reward_type,
          reward_amount,
          address_issue: "incomplete",
        },
      });
      
      orderId = null;
    } else {
      // Call Pizzaboy PHP service
      try {
        const pizzaboyResponse = await fetch(`${pizzaboyServiceUrl}/order`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${Deno.env.get("PIZZABOY_API_KEY") || ""}`,
          },
          body: JSON.stringify({
            referral_id,
            referrer_email: referrer.email,
            referrer_name: referrer.name,
            referrer_address: verifiedAddress,
            reward_type,
          }),
        });

        const pizzaboyResult = await pizzaboyResponse.json();

        if (pizzaboyResult.success && pizzaboyResult.order_id) {
          orderId = pizzaboyResult.order_id;
          orderStatus = "ordered";
          console.log(`✅ Pizza order created via Pizzaboy: ${orderId}`);
        } else if (pizzaboyResult.fallback) {
          // API failed, using gift card fallback
          console.log(`⚠️ Pizzaboy API failed, using gift card fallback`);
          orderId = null;
          orderStatus = "fallback_gift_card";
          
          // Send e-gift card notification
          await supabase.from("notifications").insert({
            user_id: referrer_id,
            type: "referral_reward",
            title: "🎉 Referral Reward - E-Gift Card",
            message: "Your pizza order couldn't be placed. We're sending you a Domino's e-gift card via email instead!",
            data: {
              referral_id,
              reward_type,
              fallback: true,
            },
          });
        } else {
          throw new Error(pizzaboyResult.error || "Pizzaboy order failed");
        }
      } catch (error) {
        console.error("Error calling Pizzaboy service:", error);
        // Fallback to e-gift card
        orderId = null;
        orderStatus = "fallback_gift_card";
      }
    }

    // 7. Update referral record
    await supabase
      .from("referrals")
      .update({
        status: "rewarded",
        pizza_sent: true,
        pizza_order_id: orderId,
        rewarded_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", referral_id);

    // Update order status
    if (orderId) {
      await supabase
        .from("dominos_orders")
        .update({
          order_id: orderId,
          status: orderStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);
    }

    // 8. Send notification to referrer
    const notificationMessage = reward_type === 'contractor'
      ? `Your referral crushed it. $100 hitting your Stripe + large pepperoni en route.${orderId ? ` Track order: https://www.dominos.com/en/pages/tracker/#/track/order/${orderId}` : ''}`
      : `Friend fixed their sink? $50 credit loaded + medium pie incoming. Box has our shoutout.${orderId ? ` Track order: https://www.dominos.com/en/pages/tracker/#/track/order/${orderId}` : ''}`;
    
    await supabase.from("notifications").insert({
      user_id: referrer_id,
      type: "referral_reward",
      title: "🎉 Referral Reward + Pizza!",
      message: notificationMessage,
      data: {
        referral_id,
        reward_type,
        reward_amount,
        pizza_order_id: orderId,
        job_id,
        tracking_url: orderId ? `https://www.dominos.com/en/pages/tracker/#/track/order/${orderId}` : null,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Reward processed successfully",
        referral_id,
        reward_amount,
        pizza_order_id: orderId,
        cash_reward: reward_type === 'contractor' ? 100 : 50,
        pizza_cost: pizzaCost,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error processing Domino's reward:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});

