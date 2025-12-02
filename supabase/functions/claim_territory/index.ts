import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ClaimRequest {
  fips: string;
  userId: string;
  entityType?: 'Individual' | 'LLC' | 'Corporation';
  email?: string;
  taxId?: string;
}

interface PricingTier {
  initial: number;
  monthly: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { fips, userId, entityType, email, taxId }: ClaimRequest = await req.json();

    if (!fips || !userId) {
      return new Response(
        JSON.stringify({ error: 'FIPS and userId are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get county data
    const { data: county, error: countyError } = await supabase
      .from('territories')
      .select('*')
      .eq('fips', fips)
      .single();

    if (countyError || !county) {
      return new Response(
        JSON.stringify({ error: 'County not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if already claimed
    if (county.priority_status !== 'available') {
      return new Response(
        JSON.stringify({ error: 'Territory already claimed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check First 300 status
    const { data: first300Claims, error: countError } = await supabase
      .from('territories')
      .select('id')
      .eq('priority_status', 'first_priority')
      .not('claimed_at', 'is', null);

    const first300Count = first300Claims?.length || 0;
    const isFirst300Available = first300Count < 300;

    // Check if user already has a First 300 claim
    const { data: userClaims, error: userClaimsError } = await supabase
      .from('territories')
      .select('id, priority_status')
      .eq('owner_id', userId)
      .eq('priority_status', 'first_priority');

    const hasFirst300Claim = (userClaims?.length || 0) > 0;

    let isFirst300 = false;
    let requiresPayment = true;
    let pricing: PricingTier = { initial: 0, monthly: 0 };

    if (isFirst300Available && !hasFirst300Claim) {
      // Free First 300 claim
      isFirst300 = true;
      requiresPayment = false;
      pricing = { initial: 0, monthly: 0 };
    } else {
      // Calculate pricing based on rurality
      const pricingMap: Record<string, PricingTier> = {
        rural: { initial: 2500, monthly: 99 },
        small: { initial: 5000, monthly: 199 },
        medium: { initial: 10000, monthly: 399 },
        metro: { initial: 25000, monthly: 799 }
      };
      pricing = pricingMap[county.rurality] || pricingMap.metro;
      requiresPayment = true;
    }

    // Update territory
    const updateData: any = {
      owner_id: userId,
      priority_status: isFirst300 ? 'first_priority' : 'second_priority',
      claimed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (isFirst300) {
      updateData.subscription_active = true;
    }

    const { data: updatedCounty, error: updateError } = await supabase
      .from('territories')
      .update(updateData)
      .eq('fips', fips)
      .select()
      .single();

    if (updateError) {
      return new Response(
        JSON.stringify({ error: 'Failed to claim territory', details: updateError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // If payment required, create Stripe checkout session
    let checkoutUrl: string | null = null;
    if (requiresPayment) {
      // In production, integrate with Stripe
      // For now, return pricing info
      checkoutUrl = `/checkout?territory_id=${updatedCounty.id}&amount=${pricing.initial}&monthly=${pricing.monthly}`;
    }

    return new Response(
      JSON.stringify({
        success: true,
        isFirst300,
        requiresPayment,
        pricing,
        checkoutUrl,
        territory: updatedCounty
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

