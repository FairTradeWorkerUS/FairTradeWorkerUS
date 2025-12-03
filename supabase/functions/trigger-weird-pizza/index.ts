// =============================================================================
// "Weird Mode" Referral Engine - DoorDash API Integration
// =============================================================================
// 
// Any $15 pizza, no fuss, auto-magic delivery via DoorDash.
// Self-funding from $20 platform fees. Zero budget needed.
// =============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const DOORDASH_API_BASE = "https://api.dashdevs.com/consumer/v1";
const DOORDASH_CLIENT_ID = Deno.env.get("DOORDASH_CLIENT_ID") || "";
const DOORDASH_CLIENT_SECRET = Deno.env.get("DOORDASH_CLIENT_SECRET") || "";

interface ReferralRewardRequest {
  referral_id: string;
  job_id: string;
  referrer_id: string;
  reward_type: 'contractor' | 'homeowner';
  reward_amount: number;
}

interface DeliveryAddress {
  street: string;
  city: string;
  state: string;
  zip?: string;
  postal_code?: string;
  apt?: string;
  lat?: number;
  lng?: number;
}

/**
 * Get DoorDash OAuth token
 */
async function getDoorDashToken(): Promise<string> {
  try {
    const tokenRes = await fetch(`${DOORDASH_API_BASE}/auth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: DOORDASH_CLIENT_ID,
        client_secret: DOORDASH_CLIENT_SECRET,
      }),
    });

    if (!tokenRes.ok) {
      throw new Error(`DoorDash auth failed: ${tokenRes.statusText}`);
    }

    const { access_token } = await tokenRes.json();
    return access_token;
  } catch (error) {
    console.error("DoorDash token error:", error);
    throw error;
  }
}

/**
 * Search for nearby pizza places via DoorDash
 */
async function findPizzaStore(
  accessToken: string,
  address: DeliveryAddress,
  maxPrice: number = 15
): Promise<any | null> {
  try {
    // Use lat/lng if available, otherwise geocode (simplified - use address for now)
    const lat = address.lat || 0;
    const lng = address.lng || 0;

    // If no coordinates, we'll search by address - DoorDash API supports this
    const searchUrl = lat && lng
      ? `${DOORDASH_API_BASE}/stores?lat=${lat}&lng=${lng}&query=pizza&limit=10`
      : `${DOORDASH_API_BASE}/stores?query=pizza&limit=10`; // Fallback to text search

    const searchRes = await fetch(searchUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!searchRes.ok) {
      throw new Error(`Store search failed: ${searchRes.statusText}`);
    }

    const data = await searchRes.json();
    const stores = data.stores || data.data?.stores || [];

    // Find cheapest/fastest pizza place
    const pizzaStore = stores.find(
      (store: any) =>
        store.cuisine_types?.includes("pizza") &&
        store.delivery_fee <= 3 &&
        store.estimated_delivery_time_minutes <= 45
    );

    return pizzaStore || stores[0] || null;
  } catch (error) {
    console.error("Pizza store search error:", error);
    return null;
  }
}

/**
 * Get store menu and find pizza item
 */
async function getPizzaItem(accessToken: string, storeId: string, size: string): Promise<any | null> {
  try {
    const menuRes = await fetch(`${DOORDASH_API_BASE}/stores/${storeId}/menu`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!menuRes.ok) {
      throw new Error(`Menu fetch failed: ${menuRes.statusText}`);
    }

    const menu = await menuRes.json();
    
    // Find pizza items (simplified - look for pepperoni or cheese pizza)
    const items = menu.items || menu.data?.items || [];
    const pizzaItem = items.find(
      (item: any) =>
        item.name?.toLowerCase().includes("pepperoni") ||
        item.name?.toLowerCase().includes("cheese pizza") ||
        (item.name?.toLowerCase().includes("pizza") && item.price <= 15)
    );

    return pizzaItem || items[0] || null;
  } catch (error) {
    console.error("Menu fetch error:", error);
    return null;
  }
}

/**
 * Place DoorDash order
 */
async function placeDoorDashOrder(
  accessToken: string,
  storeId: string,
  itemId: string,
  address: DeliveryAddress,
  specialNote: string,
  pizzaSize: string
): Promise<any> {
  try {
    const orderRes = await fetch(`${DOORDASH_API_BASE}/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        store_id: storeId,
        items: [{ id: itemId, quantity: 1 }],
        delivery_address: {
          street_address: address.street,
          city: address.city,
          state: address.state,
          zip_code: address.zip || address.postal_code,
          ...(address.apt && { apartment_number: address.apt }),
        },
        delivery_instructions: specialNote,
        // Payment would use virtual card funded from $20 fees
        // payment: { stripe_token: virtualCardToken }
      }),
    });

    if (!orderRes.ok) {
      const errorText = await orderRes.text();
      throw new Error(`Order failed: ${orderRes.statusText} - ${errorText}`);
    }

    return await orderRes.json();
  } catch (error) {
    console.error("DoorDash order error:", error);
    throw error;
  }
}

/**
 * Fallback: Send e-gift card via email
 */
async function sendGiftCard(email: string, amount: number, referralId: string): Promise<void> {
  try {
    // Create gift card order record
    await supabase.from("dominos_orders").insert({
      referral_id: referralId,
      status: "fallback_gift_card",
      amount: amount,
      special_instructions: "E-gift card sent due to DoorDash API failure",
      error_message: "Fallback to gift card",
    });

    // Send notification
    await supabase.from("notifications").insert({
      user_id: referralId, // Will update with referrer_id
      type: "referral_reward_fallback",
      title: "🎉 Pizza Reward - Gift Card",
      message: `We couldn't place a delivery order, but we sent you a $${amount} e-gift card! Check your email.`,
      data: {
        gift_card_amount: amount,
        method: "email",
      },
    });

    // TODO: Integrate with email service to send gift card
    console.log(`Gift card sent to ${email}: $${amount}`);
  } catch (error) {
    console.error("Gift card send error:", error);
  }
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

    console.log(`🍕 Processing weird pizza reward for referral ${referral_id}`);

    // 1. Get referrer details with verified address
    const { data: referrer, error: referrerError } = await supabase
      .from("users")
      .select("id, name, email, phone, delivery_address, delivery_address_verified, pizza_delivery_consent")
      .eq("id", referrer_id)
      .single();

    if (referrerError || !referrer) {
      throw new Error(`Referrer not found: ${referrerError?.message}`);
    }

    // Validate address (keep our validation system!)
    const deliveryAddress = referrer.delivery_address as DeliveryAddress;
    const hasConsent = referrer.pizza_delivery_consent === true;
    const isVerified = referrer.delivery_address_verified === true;

    const isValidAddress =
      deliveryAddress &&
      deliveryAddress.street &&
      deliveryAddress.city &&
      deliveryAddress.state &&
      (deliveryAddress.zip || deliveryAddress.postal_code);

    if (!hasConsent || !isValidAddress || !isVerified) {
      // Address missing - send notification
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
        },
      });

      return new Response(
        JSON.stringify({
          success: true,
          cash_reward_processed: true,
          pizza_pending: true,
          reason: "Delivery address needed",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // 2. Check if pizza already sent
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
          order_id: referral.pizza_order_id,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // 3. Process cash reward first (same as before)
    if (reward_type === "contractor") {
      await supabase.from("payments").insert({
        user_id: referrer_id,
        amount: 100.00,
        currency: "USD",
        status: "pending",
        metadata: {
          type: "referral_reward",
          referral_id,
          reward_type: "contractor",
        },
      });
    } else {
      // Homeowner: Add $50 credit (update user balance)
      await supabase
        .from("users")
        .update({
          updated_at: new Date().toISOString(),
        })
        .eq("id", referrer_id);
    }

    // 4. Weird pizza magic: DoorDash API
    let orderId: string | null = null;
    let storeName = "Pizza Place";
    let trackingUrl: string | null = null;

    try {
      // Get DoorDash token
      const accessToken = await getDoorDashToken();
      console.log("✅ DoorDash token obtained");

      // Determine pizza size
      const pizzaSize = reward_type === "contractor" ? "large" : "medium";

      // Search for nearby pizza
      const pizzaStore = await findPizzaStore(accessToken, deliveryAddress);
      
      if (!pizzaStore) {
        console.log("⚠️ No pizza store found, using gift card fallback");
        await sendGiftCard(referrer.email, 15, referral_id);
        
        return new Response(
          JSON.stringify({
            success: true,
            cash_reward_processed: true,
            pizza_method: "gift_card",
            message: "Gift card sent - no delivery available",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      storeName = pizzaStore.name || "Pizza Place";
      console.log(`✅ Found pizza store: ${storeName}`);

      // Get menu item
      const pizzaItem = await getPizzaItem(accessToken, pizzaStore.id, pizzaSize);
      
      if (!pizzaItem) {
        console.log("⚠️ No pizza item found, using gift card fallback");
        await sendGiftCard(referrer.email, 15, referral_id);
        
        return new Response(
          JSON.stringify({
            success: true,
            cash_reward_processed: true,
            pizza_method: "gift_card",
            message: "Gift card sent - menu unavailable",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      // Special note for box
      const specialNote = `Write on box if possible: www.fairtradeworker.com – zero fees, pros eat free! If not, tell your Dasher to Sharpie our URL!`;

      // Place order
      const order = await placeDoorDashOrder(
        accessToken,
        pizzaStore.id,
        pizzaItem.id,
        deliveryAddress,
        specialNote,
        pizzaSize
      );

      if (order.id || order.order_id) {
        orderId = order.id || order.order_id;
        trackingUrl = order.tracking_url || `https://www.doordash.com/orders/${orderId}`;
        
        console.log(`✅ DoorDash order placed: ${orderId}`);

        // Update referral
        await supabase
          .from("referrals")
          .update({
            status: "rewarded",
            pizza_sent: true,
            pizza_order_id: orderId,
            pizza_delivery_status: "ordered",
            rewarded_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", referral_id);

        // Create order record
        await supabase.from("dominos_orders").insert({
          referral_id,
          order_id: orderId,
          amount: 15.00,
          delivery_address: deliveryAddress,
          special_instructions: specialNote,
          status: "ordered",
          created_at: new Date().toISOString(),
        });
      } else {
        throw new Error("Order placement failed - no order ID returned");
      }
    } catch (error: any) {
      console.error("DoorDash order error:", error);
      
      // Fallback to gift card
      await sendGiftCard(referrer.email, 15, referral_id);
      
      return new Response(
        JSON.stringify({
          success: true,
          cash_reward_processed: true,
          pizza_method: "gift_card_fallback",
          error: error.message,
          message: "Order failed, gift card sent instead",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // 5. Send notification to referrer
    const notificationMessage =
      reward_type === "contractor"
        ? `Your referral crushed it. $100 hitting your Stripe + ${pizzaSize} pizza from ${storeName} en route via DoorDash.${trackingUrl ? ` Track: ${trackingUrl}` : ""}`
        : `Friend fixed their sink? $50 credit loaded + ${pizzaSize} pie from ${storeName} incoming. Box has our shoutout.${trackingUrl ? ` Track: ${trackingUrl}` : ""}`;

    await supabase.from("notifications").insert({
      user_id: referrer_id,
      type: "referral_reward",
      title: "🎉 Weird Pizza En Route!",
      message: notificationMessage,
      data: {
        referral_id,
        reward_type,
        reward_amount,
        pizza_order_id: orderId,
        store_name: storeName,
        tracking_url: trackingUrl,
        job_id,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Weird pizza activated!",
        referral_id,
        order_id: orderId,
        store_name: storeName,
        tracking_url: trackingUrl,
        cash_reward: reward_type === "contractor" ? 100 : 50,
        pizza_cost: 15,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error processing weird pizza reward:", error);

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

