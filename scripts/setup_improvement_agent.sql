-- =============================================================================
-- FairTradeWorker Autonomous Improvement Agent - Database Setup
-- =============================================================================
-- Run this in Supabase SQL Editor to set up the agent's tables
-- =============================================================================

-- Track template changes made by the agent
CREATE TABLE IF NOT EXISTS template_changes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    category TEXT NOT NULL,
    adjustment_type TEXT NOT NULL,
    old_value DECIMAL(10,4),
    new_value DECIMAL(10,4),
    changed_at TIMESTAMPTZ DEFAULT NOW(),
    changed_by TEXT DEFAULT 'autonomous_agent'
);

-- Store agent notes for human review
CREATE TABLE IF NOT EXISTS agent_notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    note TEXT NOT NULL,
    category TEXT,
    improvement_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'pending_review',
    reviewed_by UUID REFERENCES auth.users(id),
    reviewed_at TIMESTAMPTZ
);

-- Category templates (pricing baselines)
CREATE TABLE IF NOT EXISTS category_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    category TEXT UNIQUE NOT NULL,
    labor_rate DECIMAL(10,2) DEFAULT 50.00,
    material_markup DECIMAL(5,2) DEFAULT 1.15,  -- 15% markup
    buffer_pct DECIMAL(5,2) DEFAULT 10.00,  -- 10% buffer
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default templates for all service categories
INSERT INTO category_templates (category, labor_rate, material_markup, buffer_pct) VALUES
    ('Concrete', 65.00, 1.15, 12.00),
    ('Interior & Finish', 50.00, 1.12, 10.00),
    ('Plumbing', 75.00, 1.20, 12.00),
    ('Electrical', 85.00, 1.20, 12.00),
    ('HVAC', 80.00, 1.18, 12.00),
    ('Exterior & Lifestyle', 55.00, 1.10, 8.00),
    ('Structural', 70.00, 1.18, 15.00),
    ('Cleaning', 35.00, 1.05, 5.00),
    ('Handyman', 50.00, 1.12, 10.00),
    ('Pests', 60.00, 1.15, 10.00)
ON CONFLICT (category) DO NOTHING;

-- User feedback on scopes
CREATE TABLE IF NOT EXISTS scope_feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    job_id UUID REFERENCES jobs(id),
    rating TEXT CHECK (rating IN ('thumbs_up', 'thumbs_down')),
    comment TEXT,
    category TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id)
);

-- Intelligence API prompt updates
CREATE TABLE IF NOT EXISTS intelligence_prompt_updates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    endpoint TEXT NOT NULL,
    old_prompt TEXT,
    new_prompt TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by TEXT DEFAULT 'autonomous_agent',
    status TEXT DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected'))
);

-- Intelligence API learning feedback (if not exists)
CREATE TABLE IF NOT EXISTS intelligence_learning_feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    prediction_id TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    avg_accuracy DECIMAL(5,2),
    total_predictions INTEGER DEFAULT 0,
    confidence_adjustment DECIMAL(5,2) DEFAULT 1.0,
    learning_context JSONB
);

-- Add actual_cost column to jobs if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'jobs' AND column_name = 'actual_cost'
    ) THEN
        ALTER TABLE jobs ADD COLUMN actual_cost DECIMAL(10,2);
    END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_template_changes_category ON template_changes(category);
CREATE INDEX IF NOT EXISTS idx_agent_notes_status ON agent_notes(status);
CREATE INDEX IF NOT EXISTS idx_scope_feedback_job_id ON scope_feedback(job_id);
CREATE INDEX IF NOT EXISTS idx_intelligence_learning_endpoint ON intelligence_learning_feedback(endpoint);
CREATE INDEX IF NOT EXISTS idx_jobs_actual_cost ON jobs(actual_cost) WHERE actual_cost IS NOT NULL;

-- Grant permissions (adjust as needed for your RLS policies)
-- These tables should be accessible by the service role key used by the agent

COMMENT ON TABLE template_changes IS 'Tracks all template adjustments made by the autonomous agent';
COMMENT ON TABLE agent_notes IS 'Notes and findings from the agent for human review';
COMMENT ON TABLE category_templates IS 'Pricing templates for each service category';
COMMENT ON TABLE scope_feedback IS 'User feedback on job scope accuracy';
COMMENT ON TABLE intelligence_prompt_updates IS 'Prompt improvements suggested by the agent';
COMMENT ON TABLE intelligence_learning_feedback IS 'Learning feedback from Intelligence API usage';

-- =============================================================================
-- Autonomous Development System Tables
-- =============================================================================

-- Error logs for bug detection
CREATE TABLE IF NOT EXISTS error_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    message TEXT NOT NULL,
    stack_trace TEXT,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'processing', 'fixed', 'ignored')),
    users_affected INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    fixed_at TIMESTAMPTZ
);

-- User bug reports
CREATE TABLE IF NOT EXISTS bug_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'processing', 'fixed', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crash reports (mobile app)
CREATE TABLE IF NOT EXISTS crash_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    crash_signature TEXT NOT NULL,
    stack_trace TEXT,
    device_info JSONB,
    app_version TEXT,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'processing', 'fixed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval queue for batched changes
CREATE TABLE IF NOT EXISTS approval_queue (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    change_id TEXT UNIQUE NOT NULL,
    change_data JSONB NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'deployed')),
    batch_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    approved_at TIMESTAMPTZ,
    approved_by UUID REFERENCES auth.users(id),
    rejected_at TIMESTAMPTZ,
    rejected_by UUID REFERENCES auth.users(id),
    rejection_reason TEXT,
    deployed_at TIMESTAMPTZ
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_error_logs_status ON error_logs(status);
CREATE INDEX IF NOT EXISTS idx_bug_reports_status ON bug_reports(status);
CREATE INDEX IF NOT EXISTS idx_crash_reports_signature ON crash_reports(crash_signature);
CREATE INDEX IF NOT EXISTS idx_approval_queue_batch ON approval_queue(batch_id, status);
CREATE INDEX IF NOT EXISTS idx_approval_queue_status ON approval_queue(status);

COMMENT ON TABLE error_logs IS 'Application error logs for bug detection';
COMMENT ON TABLE bug_reports IS 'User-submitted bug reports';
COMMENT ON TABLE crash_reports IS 'Mobile app crash reports';
COMMENT ON TABLE approval_queue IS 'Queue of changes awaiting batch approval';

-- =============================================================================
-- PDF Storage Setup
-- =============================================================================

-- Note: Create 'scopes' bucket in Supabase Storage manually:
-- 1. Go to Storage > Buckets
-- 2. Create new bucket: 'scopes'
-- 3. Make it public or configure RLS policies
-- 4. Set file size limit: 10MB (PDFs are typically < 1MB)

