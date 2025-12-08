-- CRM-Forged: Saga Pattern Tables
-- Atomic business flows with compensation and idempotency

CREATE TABLE IF NOT EXISTS sagas (
  id UUID PRIMARY KEY,
  flow_name TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'running', -- running, completed, failed, rolled_back
  metadata JSONB,
  result JSONB,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  failed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '7 days'
);

CREATE INDEX IF NOT EXISTS idx_sagas_user_flow ON sagas(user_id, flow_name);
CREATE INDEX IF NOT EXISTS idx_sagas_status ON sagas(status);
CREATE INDEX IF NOT EXISTS idx_sagas_expires ON sagas(expires_at) WHERE expires_at < NOW();

-- Event-sourced audit log
CREATE TABLE IF NOT EXISTS saga_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  saga_id UUID NOT NULL REFERENCES sagas(id) ON DELETE CASCADE,
  step_name TEXT NOT NULL,
  status TEXT NOT NULL, -- completed, failed, rolled_back
  result JSONB,
  error TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_saga_events_saga ON saga_events(saga_id, timestamp);

-- Function to clean expired sagas
CREATE OR REPLACE FUNCTION cleanup_expired_sagas()
RETURNS void AS $$
BEGIN
  DELETE FROM sagas WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE sagas IS 'CRM-Forged: Atomic saga orchestrations for business flows';
COMMENT ON TABLE saga_events IS 'CRM-Forged: Event-sourced audit log for saga executions';
