-- Enterprise CRM Core - Saga Tables Migration
-- v2.2.0-400K-CRUISE-CONTROL

-- Sagas table for tracking business flow execution
CREATE TABLE IF NOT EXISTS sagas (
  id UUID PRIMARY KEY,
  account_id UUID NOT NULL,
  flow_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed', 'rolled_back')),
  metadata JSONB DEFAULT '{}',
  result JSONB,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  INDEX idx_sagas_account (account_id),
  INDEX idx_sagas_status (status),
  INDEX idx_sagas_flow (flow_name)
);

-- Saga events for immutable audit log
CREATE TABLE IF NOT EXISTS saga_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  saga_id UUID NOT NULL REFERENCES sagas(id) ON DELETE CASCADE,
  step_name TEXT NOT NULL,
  status TEXT NOT NULL,
  result JSONB,
  error TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  INDEX idx_saga_events_saga (saga_id),
  INDEX idx_saga_events_timestamp (timestamp)
);

-- Idempotency check (reuse from v2.0.1-patch, ensure exists)
CREATE TABLE IF NOT EXISTS idempotency_keys (
  id UUID PRIMARY KEY,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  UNIQUE (resource_type, resource_id)
);
