// Project Timeline API
// GET /api/jobs/[id]/timeline

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

export async function GET(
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
    const jobId = params.id;

    // Verify user has access to this job
    const { data: job } = await supabaseAdmin!
      .from('jobs')
      .select('homeowner_id, contractor_id, status')
      .eq('id', jobId)
      .single();

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (job.homeowner_id !== user.id && job.contractor_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get timeline events
    const { data: events } = await supabaseAdmin!
      .from('timeline_events')
      .select('*')
      .eq('job_id', jobId)
      .order('timestamp', { ascending: true });

    // Auto-generate events from job status if no events exist
    const timelineEvents = events || [];
    
    // Add quote_accepted event if job exists
    if (job.status !== 'posted') {
      timelineEvents.push({
        id: `auto-${jobId}-quote-accepted`,
        eventType: 'quote_accepted',
        timestamp: (job as any).created_at || new Date().toISOString(),
        isCompleted: true,
      });
    }

    // Add current status event
    const statusEventMap: Record<string, string> = {
      'in_progress': 'work_in_progress',
      'completed': 'job_complete',
    };

    if (statusEventMap[job.status]) {
      timelineEvents.push({
        id: `auto-${jobId}-${job.status}`,
        eventType: statusEventMap[job.status] as any,
        timestamp: (job as any).updated_at || new Date().toISOString(),
        isCompleted: job.status === 'completed',
      });
    }

    return NextResponse.json({
      events: timelineEvents,
    });
  } catch (error: any) {
    console.error('Timeline fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch timeline' },
      { status: 500 }
    );
  }
}

