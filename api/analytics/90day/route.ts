// CRM-Forged C09: Analytics endpoint using materialized view
// Prevents OOM by reading from pre-aggregated MV instead of raw events

import { NextRequest, NextResponse } from 'next/server';
import { withRequestId, getRequestId } from '@/middleware/requestId';
import { supabaseAdmin } from '@/api/lib/db';

async function handleAnalytics(request: NextRequest, requestId: string): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start') || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    const endDate = searchParams.get('end') || new Date().toISOString();

    // CRM-Forged C09: Query materialized view instead of raw events table
    // This prevents OOM on large datasets
    const { data, error } = await supabaseAdmin!
      .from('analytics_90day_mv')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });

    if (error) {
      console.error(`[${requestId}] Analytics query error:`, error);
      throw error;
    }

    // Aggregate results
    const aggregated = {
      totalEvents: data?.reduce((sum, row) => sum + (row.total_events || 0), 0) || 0,
      uniqueUsers: new Set(data?.map(row => row.unique_users) || []).size,
      uniqueJobs: new Set(data?.map(row => row.unique_jobs) || []).size,
      jobsCreated: data?.reduce((sum, row) => sum + (row.jobs_created || 0), 0) || 0,
      bidsPlaced: data?.reduce((sum, row) => sum + (row.bids_placed || 0), 0) || 0,
      revenueCents: data?.reduce((sum, row) => sum + (row.revenue_cents || 0), 0) || 0,
      avgCompletionHours: data?.reduce((sum, row, idx, arr) => {
        if (row.avg_completion_hours) {
          return sum + row.avg_completion_hours;
        }
        return sum;
      }, 0) / (data?.length || 1),
      dailyBreakdown: data || [],
    };

    return NextResponse.json(aggregated, {
      status: 200,
      headers: {
        'X-Response-Time': `${Date.now()}ms`,
        'X-Data-Source': 'materialized-view',
      },
    });
  } catch (error: any) {
    console.error(`[${requestId}] Analytics error:`, error);
    return NextResponse.json(
      { error: error.message || 'Analytics query failed' },
      { status: 500 }
    );
  }
}

export const GET = withRequestId(handleAnalytics);
