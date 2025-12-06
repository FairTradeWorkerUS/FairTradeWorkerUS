-- FairTradeWorker Depth Pack Features
-- Database migrations for all new features
-- All columns are nullable to avoid breaking changes

-- ============================================================================
-- SECTION 1: MONEY MAKERS
-- ============================================================================

-- Finish Today Option (1A)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS finish_today_offered BOOLEAN DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS finish_today_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS finish_today_accepted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS scheduled_start_time TIMESTAMP WITH TIME ZONE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS scheduled_end_time TIMESTAMP WITH TIME ZONE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS estimated_duration_hours NUMERIC;

-- Travel Fee Calculator (1B)
ALTER TABLE bids ADD COLUMN IF NOT EXISTS travel_fee_cents INTEGER;
ALTER TABLE bids ADD COLUMN IF NOT EXISTS travel_drive_time_minutes INTEGER;

-- Tiered Quotes (1C)
ALTER TABLE bids ADD COLUMN IF NOT EXISTS tier_type TEXT CHECK (tier_type IN ('single', 'good', 'better', 'best'));
ALTER TABLE bids ADD COLUMN IF NOT EXISTS parent_quote_id UUID REFERENCES bids(id) ON DELETE SET NULL;
ALTER TABLE bids ADD COLUMN IF NOT EXISTS tier_name TEXT;

-- Instant Payout (1D)
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payout_speed TEXT CHECK (payout_speed IN ('standard', 'instant'));
ALTER TABLE payments ADD COLUMN IF NOT EXISTS instant_payout_fee_cents INTEGER;

-- Weather Protection (1E)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS weather_protection_selected BOOLEAN DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS weather_protection_selected_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS weather_forecast_risk JSONB;

-- ============================================================================
-- SECTION 2: CONTRACTOR SUPERPOWERS
-- ============================================================================

-- Scope Creep Documenter (2B)
CREATE TABLE IF NOT EXISTS scope_changes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  photo_url TEXT,
  description TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  homeowner_response_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scope_changes_job ON scope_changes(job_id);
CREATE INDEX IF NOT EXISTS idx_scope_changes_status ON scope_changes(status);

-- Material Cost Breakdown (2C)
ALTER TABLE bids ADD COLUMN IF NOT EXISTS materials_json JSONB;
ALTER TABLE bids ADD COLUMN IF NOT EXISTS labor_subtotal_cents INTEGER;
ALTER TABLE bids ADD COLUMN IF NOT EXISTS materials_subtotal_cents INTEGER;

-- Smart Reply Templates (2D)
CREATE TABLE IF NOT EXISTS smart_reply_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  template_key TEXT NOT NULL,
  template_text TEXT NOT NULL,
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_smart_reply_contractor ON smart_reply_templates(contractor_id);

-- Photo Organizer (2E)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS photos JSONB;
-- photos structure: [{id, url, stage: 'before'|'progress'|'after', timestamp, is_best}]

-- ============================================================================
-- SECTION 3: HOMEOWNER HAPPINESS
-- ============================================================================

-- Project Timeline (3A)
CREATE TABLE IF NOT EXISTS timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_timeline_events_job ON timeline_events(job_id);
CREATE INDEX IF NOT EXISTS idx_timeline_events_timestamp ON timeline_events(timestamp);

-- Price Confidence (3B)
-- Uses existing bids table, no new columns needed

-- Contractor Comparison (3C)
-- Uses localStorage, no database needed

-- Quick Rebooking (3D)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS suggested_rebook_date DATE;

-- ============================================================================
-- SECTION 4: RETENTION ENGINES
-- ============================================================================

-- Contractor Streak Tracker (4A)
CREATE TABLE IF NOT EXISTS streaks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  streak_type TEXT NOT NULL CHECK (streak_type IN ('job', 'rating', 'response', 'photo')),
  current_count INTEGER DEFAULT 0,
  best_count INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(contractor_id, streak_type)
);

CREATE INDEX IF NOT EXISTS idx_streaks_contractor ON streaks(contractor_id);
CREATE INDEX IF NOT EXISTS idx_streaks_type ON streaks(streak_type);

-- Homeowner Loyalty (4B)
-- Uses existing loyalty program tables, extend if needed
ALTER TABLE users ADD COLUMN IF NOT EXISTS loyalty_points INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS loyalty_points_earned_total INTEGER DEFAULT 0;

-- Contractor Referral (4C)
ALTER TABLE users ADD COLUMN IF NOT EXISTS contractor_referrer_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_bonus_earned_cents INTEGER DEFAULT 0;

-- Annual Summary (4D)
CREATE TABLE IF NOT EXISTS annual_summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  summary_data_json JSONB NOT NULL,
  email_sent BOOLEAN DEFAULT FALSE,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, year)
);

CREATE INDEX IF NOT EXISTS idx_annual_summaries_user ON annual_summaries(user_id);
CREATE INDEX IF NOT EXISTS idx_annual_summaries_year ON annual_summaries(year);

-- ============================================================================
-- SECTION 5: TRUST & SAFETY
-- ============================================================================

-- Verified Identity Badges (5A)
CREATE TABLE IF NOT EXISTS verification_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_type TEXT NOT NULL CHECK (badge_type IN ('id', 'license', 'insurance', 'background')),
  verified_at TIMESTAMP WITH TIME ZONE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  doc_url TEXT,
  verified_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_badges_contractor ON verification_badges(contractor_id);
CREATE INDEX IF NOT EXISTS idx_verification_badges_type ON verification_badges(badge_type);

-- Escrow Payment Protection (5B)
ALTER TABLE payments ADD COLUMN IF NOT EXISTS escrow_status TEXT CHECK (escrow_status IN ('none', 'held', 'released', 'disputed'));
ALTER TABLE payments ADD COLUMN IF NOT EXISTS escrow_held_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS escrow_released_at TIMESTAMP WITH TIME ZONE;

-- Review Authenticity (5C)
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS verified_purchase BOOLEAN DEFAULT FALSE;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS authenticity_flags JSONB;

-- ============================================================================
-- SECTION 6: NETWORK EFFECTS
-- ============================================================================

-- Contractor-to-Contractor Referrals (6A)
CREATE TABLE IF NOT EXISTS contractor_referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referrer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  referee_id UUID REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed')),
  bonus_paid_cents INTEGER DEFAULT 0,
  bonus_paid_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contractor_referrals_referrer ON contractor_referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_contractor_referrals_referee ON contractor_referrals(referee_id);
CREATE INDEX IF NOT EXISTS idx_contractor_referrals_status ON contractor_referrals(status);

-- Territory Leaderboard (6B)
CREATE TABLE IF NOT EXISTS territory_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  month DATE NOT NULL,
  metrics_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(territory_id, month)
);

CREATE INDEX IF NOT EXISTS idx_territory_metrics_territory ON territory_metrics(territory_id);
CREATE INDEX IF NOT EXISTS idx_territory_metrics_month ON territory_metrics(month);

-- Local Service Bundles (6C)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS bundle_id UUID;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS bundle_discount_percent INTEGER;

-- ============================================================================
-- SECTION 7: OPERATIONS & INSIGHTS
-- ============================================================================

-- Contractor Success Score (7A)
CREATE TABLE IF NOT EXISTS contractor_success_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  components_json JSONB NOT NULL,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_success_scores_contractor ON contractor_success_scores(contractor_id);
CREATE INDEX IF NOT EXISTS idx_success_scores_calculated ON contractor_success_scores(calculated_at);

-- Market Health Dashboard (7B)
CREATE TABLE IF NOT EXISTS market_health_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  metrics_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(territory_id, date)
);

CREATE INDEX IF NOT EXISTS idx_market_health_territory ON market_health_snapshots(territory_id);
CREATE INDEX IF NOT EXISTS idx_market_health_date ON market_health_snapshots(date);

-- Pricing Intelligence (7C)
CREATE TABLE IF NOT EXISTS pricing_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_type TEXT NOT NULL,
  region TEXT NOT NULL,
  date DATE NOT NULL,
  metrics_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pricing_insights_service ON pricing_insights(service_type);
CREATE INDEX IF NOT EXISTS idx_pricing_insights_region ON pricing_insights(region);
CREATE INDEX IF NOT EXISTS idx_pricing_insights_date ON pricing_insights(date);

-- ============================================================================
-- ANALYTICS TABLE (if not exists)
-- ============================================================================

CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  job_id UUID,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_user ON analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics(created_at);

-- ============================================================================
-- INVOICES TABLE (if not exists)
-- ============================================================================

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  homeowner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  line_items JSONB,
  total_amount NUMERIC,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_job ON invoices(job_id);
CREATE INDEX IF NOT EXISTS idx_invoices_contractor ON invoices(contractor_id);

-- ============================================================================
-- REVIEWS TABLE (if not exists)
-- ============================================================================

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  homeowner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_job ON reviews(job_id);
CREATE INDEX IF NOT EXISTS idx_reviews_contractor ON reviews(contractor_id);

