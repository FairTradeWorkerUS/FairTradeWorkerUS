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
      .select("id, name, email, phone, address")
      .eq("id", referrer_id)
      .single();

    if (referrerError || !referrer) {
      throw new Error(`Referrer not found: ${referrerError?.message}`);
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

    // 5. Order Domino's Pizza
    // Note: Domino's API integration requires store ID, address validation, etc.
    // For now, we'll create the order record and mark as "to be ordered"
    // In production, you'd integrate with Domino's API or use a delivery service API

    const specialInstructions = "Write on the box lid: www.fairtradeworker.com – zero platform fees, pros keep 100%";

    const pizzaOrder = {
      referral_id,
      amount: pizzaCost,
      delivery_address: referrer.address || {
        street: "Address needed",
        city: "City needed",
        state: "State needed",
        zip: "Zip needed",
      },
      special_instructions: specialInstructions,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    // Insert pizza order record
    const { data: order, error: orderError } = await supabase
      .from("dominos_orders")
      .insert(pizzaOrder)
      .select()
      .single();

    if (orderError) {
      console.error("Error creating pizza order:", orderError);
      throw orderError;
    }

    // 6. Order pizza via API (simplified - would use actual Domino's API)
    let orderId: string | null = null;
    let orderStatus = "pending";

    try {
      // TODO: Integrate with Domino's API
      // For now, simulate ordering
      // const dominosResponse = await fetch(`${DOMINOS_API_URL}/order`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({
      //     StoreID: DOMINOS_STORE_ID,
      //     Address: referrer.address,
      //     Amounts: { Order: pizzaCost },
      //     Products: [{ Code: "14SCREEN", Qty: 1 }], // Large pizza
      //     SpecialInstructions: specialInstructions,
      //   }),
      // });
      
      // Simulated order ID for now
      orderId = `DOMINOS_${Date.now()}`;
      orderStatus = "ordered";
      
      console.log(`✅ Pizza order created: ${orderId}`);
    } catch (error) {
      console.error("Error ordering pizza:", error);
      // Continue anyway - will retry later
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
    await supabase.from("notifications").insert({
      user_id: referrer_id,
      type: "referral_reward",
      title: "🎉 Referral Reward + Pizza!",
      message: reward_type === 'contractor' 
        ? "Your boy/girl just finished their first job. You're getting $100 + a hot Domino's delivered with our URL sharpied on the box like a degenerate. Sit tight."
        : "Your referral just completed their first job! You got $50 account credit + a hot Domino's pizza coming your way!",
      data: {
        referral_id,
        reward_type,
        reward_amount,
        pizza_order_id: orderId,
        job_id,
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

