// Advanced Analytics - Real-time Dashboard Engine
// v2.2.0-400K-CRUISE-CONTROL
// Streaming analytics with WebSocket updates

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_ANON_KEY || ''
);

/**
 * Real-time Dashboard
 * Subscribes to analytics events and updates dashboards in real-time
 */
export class RealtimeDashboard {
  private subscriptions: Map<string, any> = new Map();

  /**
   * Subscribe to dashboard updates
   */
  subscribe(
    dashboardId: string,
    callback: (data: DashboardData) => void
  ): () => void {
    const channel = supabase
      .channel(`dashboard:${dashboardId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'analytics_events',
          filter: `dashboard_id=eq.${dashboardId}`,
        },
        (payload) => {
          callback(this.transformPayload(payload));
        }
      )
      .subscribe();

    this.subscriptions.set(dashboardId, channel);

    // Return unsubscribe function
    return () => {
      channel.unsubscribe();
      this.subscriptions.delete(dashboardId);
    };
  }

  /**
   * Get initial dashboard data
   */
  async getDashboardData(dashboardId: string): Promise<DashboardData> {
    const { data } = await supabase
      .from('dashboard_data')
      .select('*')
      .eq('id', dashboardId)
      .single();

    return this.transformData(data);
  }

  /**
   * Transform payload to dashboard format
   */
  private transformPayload(payload: any): DashboardData {
    return {
      metrics: payload.new?.metrics || {},
      timestamp: new Date(),
    };
  }

  /**
   * Transform database data
   */
  private transformData(data: any): DashboardData {
    return {
      metrics: data?.metrics || {},
      timestamp: new Date(data?.updated_at || Date.now()),
    };
  }
}

export interface DashboardData {
  metrics: Record<string, number>;
  timestamp: Date;
}
