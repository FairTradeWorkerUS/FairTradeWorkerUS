// CRM-Forged C10: Loyalty expiry email cron
// Runs daily at 08:00 UTC to send expiry warnings

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  try {
    // Check if this is a warm request
    if (req.url.includes('/__warm') || req.headers.get('x-warm-request') === 'true') {
      return new Response('warmed', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain',
          'X-Warmed': 'true',
        },
      });
    }

    // CRM-Forged C10: Find loyalty points expiring in 30 days
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);

    const { data: expiringEntries, error: queryError } = await supabase
      .from('loyalty_ledger')
      .select('*, user:users(email, name)')
      .eq('expired', false)
      .is('email_sent', null)
      .lte('expires_at', expiryDate.toISOString())
      .gte('points', 1);

    if (queryError) {
      console.error('Query error:', queryError);
      throw queryError;
    }

    if (!expiringEntries || expiringEntries.length === 0) {
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'No expiring loyalty points found',
        processed: 0 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let sentCount = 0;
    let errorCount = 0;

    // Send email for each expiring entry
    for (const entry of expiringEntries) {
      try {
        // Send email (use your email service - Resend, SendGrid, etc.)
        // For now, log the action
        console.log(`Sending expiry email to ${entry.user?.email} for ${entry.points} points`);

        // TODO: Integrate with email service
        // await sendEmail({
        //   to: entry.user.email,
        //   subject: 'Your Loyalty Points Are Expiring Soon',
        //   template: 'loyalty-expiry',
        //   data: {
        //     name: entry.user.name,
        //     points: entry.points,
        //     expiryDate: entry.expires_at,
        //   },
        // });

        // Mark email as sent (idempotent)
        const { error: updateError } = await supabase
          .from('loyalty_ledger')
          .update({
            email_sent: true,
            email_sent_at: new Date().toISOString(),
          })
          .eq('id', entry.id);

        if (updateError) {
          console.error(`Failed to update entry ${entry.id}:`, updateError);
          errorCount++;
        } else {
          sentCount++;
        }
      } catch (error) {
        console.error(`Error processing entry ${entry.id}:`, error);
        errorCount++;
      }
    }

    // Emit metric
    console.log(`Loyalty expiry emails: ${sentCount} sent, ${errorCount} errors`);

    return new Response(JSON.stringify({
      success: true,
      processed: expiringEntries.length,
      sent: sentCount,
      errors: errorCount,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Loyalty expiry cron error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
