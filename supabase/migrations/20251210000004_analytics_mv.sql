-- CRM-Forged C09: ClickHouse materialized views for analytics
-- Pre-aggregates 90-day metrics to prevent OOM

-- Note: This assumes ClickHouse is set up as external data source
-- For Supabase-only, we'll use Postgres materialized views

-- Materialized view for 90-day analytics (pre-aggregated)
CREATE MATERIALIZED VIEW IF NOT EXISTS analytics_90day_mv AS
SELECT
  DATE_TRUNC('day', created_at) AS date,
  COUNT(*) AS total_events,
  COUNT(DISTINCT user_id) AS unique_users,
  COUNT(DISTINCT job_id) AS unique_jobs,
  SUM(CASE WHEN event_type = 'job_created' THEN 1 ELSE 0 END) AS jobs_created,
  SUM(CASE WHEN event_type = 'bid_placed' THEN 1 ELSE 0 END) AS bids_placed,
  SUM(CASE WHEN event_type = 'payment_completed' THEN amount_cents ELSE 0 END) AS revenue_cents,
  AVG(CASE WHEN event_type = 'job_completed' THEN EXTRACT(EPOCH FROM (completed_at - created_at)) ELSE NULL END) AS avg_completion_hours
FROM events
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY DATE_TRUNC('day', created_at);

-- Index for fast queries
CREATE UNIQUE INDEX IF NOT EXISTS idx_analytics_90day_mv_date ON analytics_90day_mv(date);

-- Refresh function (run nightly via cron)
CREATE OR REPLACE FUNCTION refresh_analytics_90day_mv()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY analytics_90day_mv;
END;
$$ LANGUAGE plpgsql;

-- Add email_sent flag to loyalty_ledger for C10
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'loyalty_ledger' AND column_name = 'email_sent'
  ) THEN
    ALTER TABLE loyalty_ledger
    ADD COLUMN email_sent BOOLEAN DEFAULT FALSE,
    ADD COLUMN email_sent_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN expires_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN expired BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

COMMENT ON MATERIALIZED VIEW analytics_90day_mv IS 'CRM-Forged C09: Pre-aggregated 90-day analytics to prevent OOM';
COMMENT ON FUNCTION refresh_analytics_90day_mv IS 'Refresh materialized view nightly to keep analytics current';
