-- Database schema for Autonomous Engineering Team
-- Creates tables for agent tasks, activity logs, and approval queue

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Agent tasks table - stores all tasks created by agents
CREATE TABLE IF NOT EXISTS agent_tasks (
  task_id TEXT PRIMARY KEY,
  agent TEXT NOT NULL CHECK (agent IN ('devops', 'security', 'seo', 'design', 'qa', 'performance', 'documentation', 'analytics', 'orchestrator')),
  priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3, 4, 5)),
  status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'analysis_complete', 'fix_generated', 'testing', 'tests_passed', 'tests_failed', 'staged', 'awaiting_approval', 'approved', 'rejected', 'deployed', 'blocked')),
  risk_level TEXT NOT NULL CHECK (risk_level IN ('none', 'low', 'medium', 'high', 'critical')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Agent activity log - tracks all agent actions
CREATE TABLE IF NOT EXISTS agent_activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_name TEXT NOT NULL CHECK (agent_name IN ('devops', 'security', 'seo', 'design', 'qa', 'performance', 'documentation', 'analytics', 'orchestrator')),
  action TEXT NOT NULL,
  input_data JSONB DEFAULT '{}'::jsonb,
  success BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approval queue - batches tasks awaiting human approval
CREATE TABLE IF NOT EXISTS approval_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  change_id TEXT NOT NULL REFERENCES agent_tasks(task_id) ON DELETE CASCADE,
  batch_id TEXT NOT NULL,
  change_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'deployed')),
  agent TEXT NOT NULL,
  priority INTEGER NOT NULL,
  risk_level TEXT NOT NULL,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Design refresh log - tracks design system refresh history
CREATE TABLE IF NOT EXISTS design_refresh_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  refresh_type TEXT NOT NULL CHECK (refresh_type IN ('full', 'partial', 'review')),
  changes_summary TEXT,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Agent health metrics - stores periodic health scores
CREATE TABLE IF NOT EXISTS agent_health_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent TEXT NOT NULL CHECK (agent IN ('devops', 'security', 'seo', 'design', 'qa', 'performance', 'documentation', 'analytics')),
  period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  health_score INTEGER NOT NULL CHECK (health_score >= 0 AND health_score <= 100),
  tasks_completed INTEGER DEFAULT 0,
  tasks_pending INTEGER DEFAULT 0,
  tasks_blocked INTEGER DEFAULT 0,
  issues_found INTEGER DEFAULT 0,
  improvements_suggested INTEGER DEFAULT 0,
  metrics JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_tasks_agent ON agent_tasks(agent);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_status ON agent_tasks(status);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_priority ON agent_tasks(priority);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_created_at ON agent_tasks(created_at);
CREATE INDEX IF NOT EXISTS idx_activity_log_agent ON agent_activity_log(agent_name);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON agent_activity_log(created_at);
CREATE INDEX IF NOT EXISTS idx_approval_queue_batch ON approval_queue(batch_id);
CREATE INDEX IF NOT EXISTS idx_approval_queue_status ON approval_queue(status);
CREATE INDEX IF NOT EXISTS idx_approval_queue_agent ON approval_queue(agent);
CREATE INDEX IF NOT EXISTS idx_health_metrics_agent ON agent_health_metrics(agent);
CREATE INDEX IF NOT EXISTS idx_health_metrics_period ON agent_health_metrics(period_start, period_end);

-- Row Level Security policies (basic - can be enhanced)
ALTER TABLE agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE design_refresh_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_health_metrics ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (allow service role full access, anon read-only for public data)
-- Service role can do everything
CREATE POLICY "Service role full access on agent_tasks"
  ON agent_tasks FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on agent_activity_log"
  ON agent_activity_log FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on approval_queue"
  ON approval_queue FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on design_refresh_log"
  ON design_refresh_log FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on agent_health_metrics"
  ON agent_health_metrics FOR ALL
  USING (auth.role() = 'service_role');

-- Comments for documentation
COMMENT ON TABLE agent_tasks IS 'Stores all tasks created by autonomous engineering team agents';
COMMENT ON TABLE agent_activity_log IS 'Logs all actions performed by agents for audit trail';
COMMENT ON TABLE approval_queue IS 'Batches tasks that require human approval before deployment';
COMMENT ON TABLE design_refresh_log IS 'Tracks design system refresh history (scheduled every 2 years)';
COMMENT ON TABLE agent_health_metrics IS 'Stores periodic health scores and metrics for each agent';

