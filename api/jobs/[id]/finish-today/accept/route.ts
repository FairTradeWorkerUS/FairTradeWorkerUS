// Finish Today Option - Accept
// POST /api/jobs/[id]/finish-today/accept

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIP(request);
  const rateLimit = await publicApiLimiter.limit(ip);
  if (!rateLimit.success) {
    return createRateLimitResponse(Math.ceil((rateLimit.reset - Date.now()) / 1000));
  }

  try {
    const { contractorId, additionalAmount } = await request.json();
    const jobId = params.id;

    if (!contractorId || !additionalAmount) {
      return NextResponse.json(
        { error: 'Contractor ID and additional amount are required' },
        { status: 400 }
      );
    }

    // Verify job belongs to user (homeowner)
    const { data: job } = await supabaseAdmin!
      .from('jobs')
      .select('homeowner_id, finish_today_offered, finish_today_accepted')
      .eq('id', jobId)
      .single();

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (job.homeowner_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (job.finish_today_accepted) {
      return NextResponse.json({ error: 'Finish today option already accepted' }, { status: 400 });
    }

    if (!job.finish_today_offered) {
      return NextResponse.json({ error: 'Finish today option not offered for this job' }, { status: 400 });
    }

    // Add line item to invoice
    const { data: invoice } = await supabaseAdmin!
      .from('invoices')
      .select('id, line_items, total_amount')
      .eq('job_id', jobId)
      .single();

    if (invoice) {
      const lineItems = invoice.line_items || [];
      lineItems.push({
        description: 'Finish Today Option',
        quantity: 1,
        unit_price: additionalAmount,
        total: additionalAmount,
      });

      const newTotal = (invoice.total_amount || 0) + additionalAmount;

      await supabaseAdmin!
        .from('invoices')
        .update({
          line_items: lineItems,
          total_amount: newTotal,
          updated_at: new Date().toISOString(),
        })
        .eq('id', invoice.id);
    }

    // Mark job as finish today accepted
    await supabaseAdmin!
      .from('jobs')
      .update({
        finish_today_accepted: true,
        finish_today_accepted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId);

    // Log analytics
    await supabaseAdmin!.from('analytics').insert({
      event_type: 'finish_today_accepted',
      user_id: user.id,
      job_id: jobId,
      metadata: {
        contractorId,
        additionalAmount,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Finish today option accepted',
    });
  } catch (error: any) {
    console.error('Finish today accept error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to accept finish today option' },
      { status: 500 }
    );
  }
}

