// Annual Summary Email Generation
// POST /api/email/annual-summary
// This endpoint is called by a cron job to generate and send annual summaries

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/api/lib/db';

export async function POST(request: NextRequest) {
  // This should be protected with a cron secret or admin auth
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { year } = await request.json().catch(() => ({ year: new Date().getFullYear() - 1 }));

    // Get all active users (contractors and homeowners)
    const { data: users } = await supabaseAdmin!
      .from('users')
      .select('id, role, email, name')
      .in('role', ['contractor', 'homeowner']);

    if (!users || users.length === 0) {
      return NextResponse.json({ message: 'No users found' });
    }

    const summaries: Array<{ userId: string; data: any }> = [];

    for (const user of users) {
      let summaryData: any = {
        year,
        jobsCompleted: 0,
        fiveStarReviews: 0,
        mostCommonService: 'N/A',
        busiestMonth: 'N/A',
      };

      if (user.role === 'contractor') {
        // Get contractor stats
        const { data: jobs } = await supabaseAdmin!
          .from('jobs')
          .select('id, actual_cost, created_at, title, homeowner_id')
          .eq('contractor_id', user.id)
          .eq('status', 'completed')
          .gte('created_at', `${year}-01-01`)
          .lte('created_at', `${year}-12-31`);

        const { data: reviews } = await supabaseAdmin!
          .from('reviews')
          .select('rating')
          .eq('contractor_id', user.id)
          .eq('rating', 5)
          .gte('created_at', `${year}-01-01`)
          .lte('created_at', `${year}-12-31`);

        summaryData = {
          ...summaryData,
          totalEarned: jobs?.reduce((sum, job) => sum + (job.actual_cost || 0), 0) || 0,
          jobsCompleted: jobs?.length || 0,
          fiveStarReviews: reviews?.length || 0,
          homeownersServed: new Set(jobs?.map(j => j.homeowner_id)).size || 0,
        };
      } else {
        // Get homeowner stats
        const { data: jobs } = await supabaseAdmin!
          .from('jobs')
          .select('id, actual_cost, created_at, title, contractor_id')
          .eq('homeowner_id', user.id)
          .eq('status', 'completed')
          .gte('created_at', `${year}-01-01`)
          .lte('created_at', `${year}-12-31`);

        summaryData = {
          ...summaryData,
          totalSpent: jobs?.reduce((sum, job) => sum + (job.actual_cost || 0), 0) || 0,
          jobsCompleted: jobs?.length || 0,
          contractorsHired: new Set(jobs?.map(j => j.contractor_id)).size || 0,
        };
      }

      // Store summary
      await supabaseAdmin!.from('annual_summaries').upsert({
        user_id: user.id,
        year,
        summary_data_json: summaryData,
        email_sent: false,
      });

      summaries.push({ userId: user.id, data: summaryData });
    }

    // In production, this would trigger email sending
    // For now, we just generate the summaries

    return NextResponse.json({
      success: true,
      summariesGenerated: summaries.length,
      message: 'Annual summaries generated',
    });
  } catch (error: any) {
    console.error('Annual summary generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate annual summaries' },
      { status: 500 }
    );
  }
}

