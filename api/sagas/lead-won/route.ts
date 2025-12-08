// CRM-Forged: Lead "Mark as Won" Saga
// C01 Fix: Atomic saga instead of simple status update

import { NextRequest, NextResponse } from 'next/server';
import { withRequestId, getRequestId } from '@/middleware/requestId';
import { Saga } from '@/lib/sagas/saga';
import { supabaseAdmin } from '@/api/lib/db';

async function handleLeadWon(request: NextRequest, requestId: string): Promise<Response> {
  try {
    const body = await request.json();
    const { leadId, userId, amount, taxVersion } = body;

    if (!leadId || !userId) {
      return NextResponse.json(
        { error: 'leadId and userId required' },
        { status: 400 }
      );
    }

    // Create saga for atomic lead→won→invoice→loyalty flow
    const saga = new Saga('lead_won', {
      userId,
      metadata: {
        leadId,
        amount: amount || 0,
        taxVersion: taxVersion || '2025-01-01',
        nonce: crypto.randomUUID(),
      },
    });

    // Step 1: Update lead status
    saga.step(
      'update_lead_status',
      async (ctx) => {
        const { data, error } = await supabaseAdmin!
          .from('leads')
          .update({ status: 'won', won_at: new Date().toISOString() })
          .eq('id', ctx.metadata!.leadId)
          .select()
          .single();

        if (error) throw error;
        return data;
      },
      async (ctx, result) => {
        // Rollback: revert to previous status
        await supabaseAdmin!
          .from('leads')
          .update({ status: result.previous_status || 'proposal' })
          .eq('id', ctx.metadata!.leadId);
      }
    );

    // Step 2: Create invoice (if amount provided)
    if (amount && amount > 0) {
      saga.step(
        'create_invoice',
        async (ctx) => {
          const invoiceData = {
            lead_id: ctx.metadata!.leadId,
            user_id: ctx.userId,
            amount: Math.round(amount * 100), // Store as cents
            tax_version: ctx.metadata!.taxVersion,
            status: 'pending',
            created_at: new Date().toISOString(),
          };

          const { data, error } = await supabaseAdmin!
            .from('invoices')
            .insert(invoiceData)
            .select()
            .single();

          if (error) throw error;
          return data;
        },
        async (ctx, result) => {
          // Rollback: delete invoice
          await supabaseAdmin!
            .from('invoices')
            .delete()
            .eq('id', result.id);
        }
      );
    }

    // Step 3: Credit loyalty points
    saga.step(
      'credit_loyalty_points',
      async (ctx) => {
        const points = 50; // Standard points for won lead
        
        const { data, error } = await supabaseAdmin!
          .from('loyalty_ledger')
          .insert({
            user_id: ctx.userId,
            points,
            reason: `Lead won: ${ctx.metadata!.leadId}`,
            transaction_id: ctx.sagaId,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      },
      async (ctx, result) => {
        // Rollback: reverse loyalty credit
        await supabaseAdmin!
          .from('loyalty_ledger')
          .update({ reversed: true })
          .eq('id', result.id);
      }
    );

    // Commit saga
    const result = await saga.commit();

    if (result.success) {
      return NextResponse.json(
        {
          success: true,
          sagaId: result.sagaId,
          status: 'completed',
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        {
          success: false,
          sagaId: result.sagaId,
          error: result.error,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error(`[${requestId}] Lead won saga error:`, error);
    return NextResponse.json(
      { error: error.message || 'Saga execution failed' },
      { status: 500 }
    );
  }
}

export const POST = withRequestId(handleLeadWon);
