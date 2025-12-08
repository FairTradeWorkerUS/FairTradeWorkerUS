-- Idempotency Keys Table
-- Prevents duplicate processing of mutating operations

CREATE TABLE IF NOT EXISTS idempotency_keys (
  key UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_path TEXT NOT NULL,
  request_body JSONB,
  response_status INTEGER,
  response_body JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '24 hours'
);

-- Index for fast lookups by user and expiration cleanup
CREATE INDEX IF NOT EXISTS idx_idempotency_keys_user_expires 
  ON idempotency_keys(user_id, expires_at);

-- Index for cleanup job
CREATE INDEX IF NOT EXISTS idx_idempotency_keys_expires 
  ON idempotency_keys(expires_at) WHERE expires_at < NOW();

-- Function to clean expired keys (run via cron)
CREATE OR REPLACE FUNCTION cleanup_expired_idempotency_keys()
RETURNS void AS $$
BEGIN
  DELETE FROM idempotency_keys WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Add comment
COMMENT ON TABLE idempotency_keys IS 'Stores idempotency keys to prevent duplicate processing of mutating API calls';
COMMENT ON COLUMN idempotency_keys.key IS 'UUID idempotency key from client (Idempotency-Key header)';
COMMENT ON COLUMN idempotency_keys.response_status IS 'HTTP status code of the original request';
COMMENT ON COLUMN idempotency_keys.response_body IS 'JSON response body from the original request';
