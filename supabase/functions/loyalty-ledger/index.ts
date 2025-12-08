// Edge Function: Loyalty Ledger Credit
// POST /functions/v1/loyalty-ledger - Credit loyalty points with idempotency
// Patch v2.0.1: Added idempotency key support
// LIGHTSPEED: Added pre-warm handler

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// LIGHTSPEED: Warm request handler
function handleWarmRequest(req: Request): Response | null {
  if (req.url.includes('/__warm') || req.headers.get('x-warm-request') === 'true') {
    return new Response('warmed', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'X-Warmed': 'true',
        'X-Response-Time': '0ms',
      },
    });
  }
  return null;
}

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

interface LoyaltyCreditRequest {
  userId: string;
  points: number;
  reason: string;
  jobId?: string;
}

serve(async (req) => {
  // LIGHTSPEED: Handle warm requests
  const warmResponse = handleWarmRequest(req);
  if (warmResponse) return warmResponse;

  try {
    // Get idempotency key from header
    const idempotencyKey = req.headers.get("Idempotency-Key");
    if (!idempotencyKey) {
      return new Response(
        JSON.stringify({ error: "Idempotency-Key header required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(idempotencyKey)) {
      return new Response(
        JSON.stringify({ error: "Invalid Idempotency-Key format. Must be UUID." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const body: LoyaltyCreditRequest = await req.json();
    const userId = body.userId || req.headers.get("x-user-id");

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check if idempotency key exists
    const { data: existingKey } = await supabase
      .from("idempotency_keys")
      .select("*")
      .eq("key", idempotencyKey)
      .single();

    if (existingKey) {
      // Return cached response
      return new Response(
        JSON.stringify({
          idempotent: true,
          transactionId: existingKey.response_body?.transactionId,
          creditedAt: existingKey.response_body?.creditedAt,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "X-Idempotent-Replay": "true",
          },
        }
      );
    }

    // Process loyalty credit
    const transactionId = `loyalty_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // In production, this would:
    // 1. Get current loyalty balance
    // 2. Add points
    // 3. Record transaction
    // 4. Update user's loyalty tier if threshold crossed

    const responseBody = {
      transactionId,
      userId,
      points: body.points,
      reason: body.reason,
      creditedAt: new Date().toISOString(),
    };

    // Store idempotency key with response
    await supabase.from("idempotency_keys").insert({
      key: idempotencyKey,
      user_id: userId,
      request_path: "/functions/v1/loyalty-ledger",
      request_body: body,
      response_status: 200,
      response_body: responseBody,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24h TTL
    });

    return new Response(JSON.stringify(responseBody), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Loyalty credit error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
