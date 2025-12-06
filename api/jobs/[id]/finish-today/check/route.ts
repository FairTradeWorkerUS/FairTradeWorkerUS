// Finish Today Option - Check Availability
// POST /api/jobs/[id]/finish-today/check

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
    const { contractorId, estimatedEndTime } = await request.json();
    const jobId = params.id;

    if (!contractorId || !estimatedEndTime) {
      return NextResponse.json(
        { error: 'Contractor ID and estimated end time are required' },
        { status: 400 }
      );
    }

    // Check if contractor has opted in for this job
    const { data: job } = await supabaseAdmin!
      .from('jobs')
      .select('finish_today_offered')
      .eq('id', jobId)
      .single();

    if (!job?.finish_today_offered) {
      return NextResponse.json(
        { hasAvailability: false, freeHoursAfter: 0 },
        { status: 200 }
      );
    }

    // Get contractor's scheduled jobs for the rest of the day
    const endTime = new Date(estimatedEndTime);
    const endOfDay = new Date(endTime);
    endOfDay.setHours(23, 59, 59, 999);

    const { data: scheduledJobs } = await supabaseAdmin!
      .from('jobs')
      .select('scheduled_start_time, scheduled_end_time, estimated_duration_hours')
      .eq('contractor_id', contractorId)
      .eq('status', 'scheduled')
      .gte('scheduled_start_time', endTime.toISOString())
      .lte('scheduled_start_time', endOfDay.toISOString());

    // Calculate free hours after estimated end time
    let freeHoursAfter = 0;
    const nextJobStart = scheduledJobs?.[0]?.scheduled_start_time
      ? new Date(scheduledJobs[0].scheduled_start_time)
      : endOfDay;

    const hoursUntilNextJob = (nextJobStart.getTime() - endTime.getTime()) / (1000 * 60 * 60);
    freeHoursAfter = Math.max(0, hoursUntilNextJob);

    // Check if contractor has at least 2 hours free
    const hasAvailability = freeHoursAfter >= 2;

    // Log analytics
    await supabaseAdmin!.from('analytics').insert({
      event_type: 'finish_today_check',
      user_id: user.id,
      job_id: jobId,
      metadata: {
        contractorId,
        freeHoursAfter,
        hasAvailability,
      },
    });

    return NextResponse.json({
      hasAvailability,
      freeHoursAfter: Math.round(freeHoursAfter * 10) / 10,
    });
  } catch (error: any) {
    console.error('Finish today check error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to check availability' },
      { status: 500 }
    );
  }
}

