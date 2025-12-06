// Weather Protection - Save Selection
// POST /api/jobs/[id]/weather-protection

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
    const { option } = await request.json();
    const jobId = params.id;

    if (!['reschedule', 'no_protection', 'add_protection'].includes(option)) {
      return NextResponse.json(
        { error: 'Invalid option' },
        { status: 400 }
      );
    }

    // Verify job belongs to user (homeowner)
    const { data: job } = await supabaseAdmin!
      .from('jobs')
      .select('homeowner_id')
      .eq('id', jobId)
      .single();

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (job.homeowner_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Save weather protection selection
    const updateData: any = {
      weather_protection_selected: option === 'add_protection',
      weather_protection_selected_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (option === 'add_protection') {
      // Add $25 line item to quote/invoice
      // This would be handled in the quote/invoice system
    }

    await supabaseAdmin!
      .from('jobs')
      .update(updateData)
      .eq('id', jobId);

    // Log analytics
    await supabaseAdmin!.from('analytics').insert({
      event_type: 'weather_protection_selected',
      user_id: user.id,
      job_id: jobId,
      metadata: {
        option,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Weather protection choice saved',
    });
  } catch (error: any) {
    console.error('Weather protection error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save weather protection choice' },
      { status: 500 }
    );
  }
}

