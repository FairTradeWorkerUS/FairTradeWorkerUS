// Smart Schedule Clustering API
// GET /api/scheduling/cluster

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { supabaseAdmin } from '@/api/lib/db';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

export async function GET(request: NextRequest) {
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
    const { searchParams } = new URL(request.url);
    const contractorId = searchParams.get('contractorId');
    const newJobLat = searchParams.get('newJobLat');
    const newJobLng = searchParams.get('newJobLng');

    if (!contractorId) {
      return NextResponse.json(
        { error: 'Contractor ID is required' },
        { status: 400 }
      );
    }

    // Get contractor's scheduled jobs for the week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const { data: jobs } = await supabaseAdmin!
      .from('jobs')
      .select('id, title, address, scheduled_start_time')
      .eq('contractor_id', contractorId)
      .eq('status', 'scheduled')
      .gte('scheduled_start_time', weekStart.toISOString())
      .lte('scheduled_start_time', weekEnd.toISOString())
      .order('scheduled_start_time', { ascending: true });

    // Calculate weekly drive time (simplified - would use route API in production)
    const weeklyDriveTime = jobs ? jobs.length * 20 : 0; // Estimate 20 min per job

    // If new job location provided, calculate distance and suggest time slots
    let suggestion: {
      jobId: string;
      distance: number;
      nearestJobId: string;
      suggestedTimeSlots: Date[];
      weeklyDriveTimeSaved: number;
    } | null = null;
    if (newJobLat && newJobLng && jobs && jobs.length > 0) {
      // Find nearest existing job (simplified - would use actual distance calculation)
      const nearestJob = jobs[0];
      
      // Calculate distance (simplified - would use route API)
      const distance = 25; // Mock distance in minutes

      // Suggest time slots near existing jobs
      const suggestedTimeSlots: Date[] = [];
      jobs.forEach((job) => {
        if (job.scheduled_start_time) {
          const jobTime = new Date(job.scheduled_start_time);
          // Suggest 1 hour before and after
          suggestedTimeSlots.push(new Date(jobTime.getTime() - 60 * 60 * 1000));
          suggestedTimeSlots.push(new Date(jobTime.getTime() + 60 * 60 * 1000));
        }
      });

      suggestion = {
        jobId: 'new-job',
        distance,
        nearestJobId: nearestJob.id,
        suggestedTimeSlots: suggestedTimeSlots.slice(0, 5),
        weeklyDriveTimeSaved: Math.round(distance * 0.3),
      };
    }

    // Format jobs for display
    const formattedJobs = (jobs || []).map((job) => ({
      id: job.id,
      address: typeof job.address === 'string' ? job.address : job.address?.street || 'Address TBD',
      lat: 0, // Would extract from address
      lng: 0, // Would extract from address
      scheduledTime: job.scheduled_start_time ? new Date(job.scheduled_start_time) : undefined,
      jobTitle: job.title,
    }));

    return NextResponse.json({
      jobs: formattedJobs,
      weeklyDriveTime,
      suggestion,
    });
  } catch (error: any) {
    console.error('Cluster API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch cluster data' },
      { status: 500 }
    );
  }
}

