-- CRM-Forged C06: Chunked upload sessions for large documents

CREATE TABLE IF NOT EXISTS upload_sessions (
  id UUID PRIMARY KEY,
  file_name TEXT NOT NULL,
  total_size BIGINT NOT NULL,
  total_chunks INTEGER NOT NULL,
  uploaded_chunks INTEGER DEFAULT 0,
  last_chunk_index INTEGER DEFAULT -1,
  mime_type TEXT,
  file_hash TEXT, -- SHA-256 hash
  status TEXT NOT NULL DEFAULT 'uploading', -- uploading, completed, failed
  final_path TEXT, -- Storage path of assembled file
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_upload_sessions_status ON upload_sessions(status, created_at);

-- Clean up old failed/incomplete sessions (run via cron)
CREATE OR REPLACE FUNCTION cleanup_stale_upload_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM upload_sessions
  WHERE status = 'uploading'
    AND created_at < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE upload_sessions IS 'CRM-Forged C06: TUS protocol chunked upload sessions';
