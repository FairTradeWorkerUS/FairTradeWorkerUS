-- Depth Pack v2.0 Database Migrations
-- Sections 8-15: Trust, Communication, Payments, Operators, Mobile, AI, Operations

-- ============================================================================
-- SECTION 8: TRUST & SAFETY (continued)
-- ============================================================================

-- Safe Messaging (8F)
ALTER TABLE messages ADD COLUMN IF NOT EXISTS flagged_for_review BOOLEAN DEFAULT FALSE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS flag_reason TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS scam_detected BOOLEAN DEFAULT FALSE;

-- Dispute Resolution (8G)
CREATE TABLE IF NOT EXISTS disputes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  filed_by UUID REFERENCES users(id) ON DELETE CASCADE,
  filed_against UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'in_review', 'resolved')),
  outcome TEXT CHECK (outcome IN ('full_refund', 'partial_refund', 'payment_released', 'additional_work', 'no_action')),
  description TEXT NOT NULL,
  evidence_json JSONB,
  resolution_notes TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_disputes_job ON disputes(job_id);
CREATE INDEX IF NOT EXISTS idx_disputes_status ON disputes(status);
CREATE INDEX IF NOT EXISTS idx_disputes_filed_by ON disputes(filed_by);

-- Safety Check-In (8H)
CREATE TABLE IF NOT EXISTS safety_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  check_in_at TIMESTAMP WITH TIME ZONE,
  check_out_at TIMESTAMP WITH TIME ZONE,
  location_lat NUMERIC,
  location_lng NUMERIC,
  emergency_activated BOOLEAN DEFAULT FALSE,
  emergency_activated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_checkins_job ON safety_checkins(job_id);
CREATE INDEX IF NOT EXISTS idx_checkins_contractor ON safety_checkins(contractor_id);

-- ============================================================================
-- SECTION 9: COMMUNICATION
-- ============================================================================

-- Smart Templates (9A)
CREATE TABLE IF NOT EXISTS message_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  template_key TEXT NOT NULL,
  template_text TEXT NOT NULL,
  category TEXT,
  usage_count INTEGER DEFAULT 0,
  is_custom BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_templates_contractor ON message_templates(contractor_id);
CREATE INDEX IF NOT EXISTS idx_templates_category ON message_templates(category);

-- Auto Status Updates (9B)
CREATE TABLE IF NOT EXISTS auto_notification_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  custom_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(contractor_id, notification_type)
);

CREATE INDEX IF NOT EXISTS idx_auto_notif_contractor ON auto_notification_settings(contractor_id);

-- Video Consultation (9C)
CREATE TABLE IF NOT EXISTS video_consultations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  thread_id UUID,
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  started_by UUID REFERENCES users(id) ON DELETE SET NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER,
  recording_url TEXT,
  photos_taken JSONB
);

CREATE INDEX IF NOT EXISTS idx_video_consultations_thread ON video_consultations(thread_id);
CREATE INDEX IF NOT EXISTS idx_video_consultations_job ON video_consultations(job_id);

-- Broadcast Messaging (9D)
CREATE TABLE IF NOT EXISTS broadcasts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  audience_type TEXT NOT NULL,
  recipient_count INTEGER,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  scheduled_for TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'sent' CHECK (status IN ('draft', 'scheduled', 'sent', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_broadcasts_contractor ON broadcasts(contractor_id);
CREATE INDEX IF NOT EXISTS idx_broadcasts_sent ON broadcasts(sent_at);

-- Language Translation (9E)
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'en';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS original_language TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS translated_language TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS translated_text TEXT;

-- Appointment Reminders (9F)
CREATE TABLE IF NOT EXISTS appointment_reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID,
  reminder_type TEXT NOT NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  confirmed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminders_appointment ON appointment_reminders(appointment_id);
CREATE INDEX IF NOT EXISTS idx_reminders_scheduled ON appointment_reminders(scheduled_for);

-- ============================================================================
-- SECTION 10: PAYMENTS & FINANCIAL
-- ============================================================================

-- Flexible Payout Options (10A)
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payout_method TEXT CHECK (payout_method IN ('standard_ach', 'next_day', 'instant', 'check', 'paypal'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS default_payout_method TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS payout_threshold_cents INTEGER;

-- Financing Options (10B)
CREATE TABLE IF NOT EXISTS financing_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  homeowner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  loan_amount_cents INTEGER NOT NULL,
  term_months INTEGER NOT NULL,
  apr NUMERIC,
  monthly_payment_cents INTEGER,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'completed')),
  provider TEXT,
  application_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_financing_job ON financing_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_financing_homeowner ON financing_applications(homeowner_id);

-- Tax Document Center (10C)
CREATE TABLE IF NOT EXISTS tax_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('1099_k', 'earnings_summary', 'expense_summary', 'mileage_summary', 'quarterly_estimate')),
  year INTEGER NOT NULL,
  document_data JSONB NOT NULL,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  downloaded_at TIMESTAMP WITH TIME ZONE,
  sent_to_accountant_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, document_type, year)
);

CREATE INDEX IF NOT EXISTS idx_tax_docs_user ON tax_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_tax_docs_year ON tax_documents(year);

-- Split Payments (10D)
CREATE TABLE IF NOT EXISTS payment_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
  payer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  payer_email TEXT,
  amount_cents INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_splits_payment ON payment_splits(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_splits_status ON payment_splits(status);

-- Recurring Billing (10E)
CREATE TABLE IF NOT EXISTS recurring_billing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  homeowner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  amount_cents INTEGER NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'quarterly', 'annually')),
  next_billing_date DATE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled', 'completed')),
  stripe_subscription_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recurring_contractor ON recurring_billing(contractor_id);
CREATE INDEX IF NOT EXISTS idx_recurring_homeowner ON recurring_billing(homeowner_id);
CREATE INDEX IF NOT EXISTS idx_recurring_next_billing ON recurring_billing(next_billing_date);

-- Expense Reimbursement (10F)
CREATE TABLE IF NOT EXISTS expense_reimbursements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount_cents INTEGER NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  receipt_url TEXT,
  markup_percent NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'invoiced')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_job ON expense_reimbursements(job_id);
CREATE INDEX IF NOT EXISTS idx_expenses_contractor ON expense_reimbursements(contractor_id);

-- Platform Fee Transparency (10G)
-- Uses existing payments table, no new columns needed

-- ============================================================================
-- SECTION 11: TERRITORY OPERATORS
-- ============================================================================

-- Operator Dashboard Pro (11A)
-- Uses existing territory_metrics table

-- Contractor Recruitment Tools (11B)
CREATE TABLE IF NOT EXISTS recruitment_prospects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  operator_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  specialty TEXT,
  stage TEXT DEFAULT 'contacted' CHECK (stage IN ('contacted', 'interested', 'applying', 'onboarding', 'active', 'declined')),
  notes TEXT,
  follow_up_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prospects_territory ON recruitment_prospects(territory_id);
CREATE INDEX IF NOT EXISTS idx_prospects_stage ON recruitment_prospects(stage);

-- Territory Performance Leaderboard (11B)
-- Uses existing territory_metrics table

-- Local Marketing Support (11C)
CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  operator_id UUID REFERENCES users(id) ON DELETE CASCADE,
  campaign_name TEXT NOT NULL,
  campaign_type TEXT,
  start_date DATE,
  end_date DATE,
  budget_cents INTEGER,
  spend_cents INTEGER DEFAULT 0,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  metrics_json JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaigns_territory ON marketing_campaigns(territory_id);

-- Operator Communication Hub (11E)
-- Uses existing messages table with operator_id filter

-- Territory Health Monitor (11F)
CREATE TABLE IF NOT EXISTS territory_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('warning', 'critical', 'opportunity')),
  message TEXT NOT NULL,
  suggested_action TEXT,
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_territory ON territory_alerts(territory_id);
CREATE INDEX IF NOT EXISTS idx_alerts_acknowledged ON territory_alerts(acknowledged);

-- ============================================================================
-- SECTION 12: MOBILE EXCELLENCE
-- ============================================================================

-- Mobile usage tracking
CREATE TABLE IF NOT EXISTS mobile_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_type TEXT,
  app_version TEXT,
  session_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_end TIMESTAMP WITH TIME ZONE,
  features_used JSONB
);

CREATE INDEX IF NOT EXISTS idx_mobile_sessions_user ON mobile_sessions(user_id);

-- Watch/Wearable data
CREATE TABLE IF NOT EXISTS wearable_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  device_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wearable_user ON wearable_actions(user_id);

-- Voice assistant commands
CREATE TABLE IF NOT EXISTS voice_commands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  command_text TEXT NOT NULL,
  intent TEXT,
  success BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voice_commands_user ON voice_commands(user_id);

-- ============================================================================
-- SECTION 13: INTELLIGENCE & AI
-- ============================================================================

-- Job Scope Analyzer Pro (13A)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS ai_scope_analysis JSONB;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS ai_confidence_score NUMERIC;

-- Intelligent Pricing Assistant (13B)
CREATE TABLE IF NOT EXISTS pricing_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID,
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  suggested_price_cents INTEGER,
  market_range_min_cents INTEGER,
  market_range_max_cents INTEGER,
  win_rate_prediction NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pricing_suggestions_contractor ON pricing_suggestions(contractor_id);

-- Smart Matching Engine (13C)
-- Uses existing matching data, extend with quality scores
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS match_quality_score NUMERIC;

-- Predictive Maintenance (13D)
CREATE TABLE IF NOT EXISTS maintenance_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  homeowner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  system_type TEXT NOT NULL,
  prediction_text TEXT NOT NULL,
  confidence_score NUMERIC,
  predicted_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_maintenance_homeowner ON maintenance_predictions(homeowner_id);

-- Chat Assistant (13E)
CREATE TABLE IF NOT EXISTS chat_assistant_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  messages_json JSONB NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  escalated_to_human BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_conversations_user ON chat_assistant_conversations(user_id);

-- Demand Forecasting (13F)
CREATE TABLE IF NOT EXISTS demand_forecasts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  territory_id UUID REFERENCES territories(id) ON DELETE SET NULL,
  service_type TEXT NOT NULL,
  forecast_date DATE NOT NULL,
  predicted_demand INTEGER,
  confidence_interval JSONB,
  factors_json JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_forecasts_territory ON demand_forecasts(territory_id);
CREATE INDEX IF NOT EXISTS idx_forecasts_date ON demand_forecasts(forecast_date);

-- ============================================================================
-- SECTION 14: OPERATIONS & ADMIN
-- ============================================================================

-- Admin Dashboard Pro (14A)
-- Uses existing analytics and admin tables

-- Fraud Detection (14B)
CREATE TABLE IF NOT EXISTS fraud_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  flag_type TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  evidence_json JSONB,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'false_positive')),
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fraud_flags_user ON fraud_flags(user_id);
CREATE INDEX IF NOT EXISTS idx_fraud_flags_status ON fraud_flags(status);

-- Support Ticket System (14C)
CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'in_progress', 'resolved', 'closed')),
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMP WITH TIME ZONE,
  satisfaction_score INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tickets_user ON support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_assigned ON support_tickets(assigned_to);

-- Content Moderation (14D)
CREATE TABLE IF NOT EXISTS content_moderation (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_type TEXT NOT NULL,
  content_id UUID NOT NULL,
  flagged_by_ai BOOLEAN DEFAULT FALSE,
  flagged_by_user UUID REFERENCES users(id) ON DELETE SET NULL,
  violation_type TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'edited')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_moderation_status ON content_moderation(status);
CREATE INDEX IF NOT EXISTS idx_moderation_type ON content_moderation(content_type);

-- System Health Monitor (14E)
CREATE TABLE IF NOT EXISTS system_health_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  metric_name TEXT NOT NULL,
  metric_value NUMERIC,
  status TEXT CHECK (status IN ('healthy', 'degraded', 'down')),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_metrics_name ON system_health_metrics(metric_name);
CREATE INDEX IF NOT EXISTS idx_health_metrics_timestamp ON system_health_metrics(timestamp);

CREATE TABLE IF NOT EXISTS system_incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status TEXT DEFAULT 'investigating' CHECK (status IN ('investigating', 'identified', 'monitoring', 'resolved')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incidents_status ON system_incidents(status);

