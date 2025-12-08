-- Compliance & Audit - Control Evidence Table
-- v2.2.0-400K-CRUISE-CONTROL

-- Control evidence table for SOC-2 compliance
CREATE TABLE IF NOT EXISTS control_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  control_id TEXT NOT NULL,
  evidence_type TEXT NOT NULL CHECK (evidence_type IN ('LOG', 'SCREENSHOT', 'CONFIG', 'TEST_RESULT')),
  evidence_data JSONB NOT NULL,
  collected_by UUID NOT NULL,
  collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  INDEX idx_control_evidence_control (control_id),
  INDEX idx_control_evidence_collected (collected_at)
);

-- Create view for control compliance status
CREATE OR REPLACE VIEW control_compliance_status AS
SELECT 
  c.control_id,
  c.criteria,
  c.status,
  COUNT(e.id) as evidence_count,
  MAX(e.collected_at) as last_evidence_date
FROM soc2_controls c
LEFT JOIN control_evidence e ON c.control_id = e.control_id
GROUP BY c.control_id, c.criteria, c.status;
