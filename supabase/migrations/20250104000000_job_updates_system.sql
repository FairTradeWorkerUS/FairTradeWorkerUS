-- Real-Time Job Updates System
-- Tracks contractor activities, photos, progress reports, and payment draws

-- Job Updates/Activities table
CREATE TABLE IF NOT EXISTS job_updates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  update_type TEXT NOT NULL CHECK (update_type IN (
    'arrival',
    'departure',
    'photo_upload',
    'progress_report',
    'draw_payment_request',
    'draw_payment_approved',
    'draw_payment_rejected',
    'milestone_complete',
    'status_change',
    'note'
  )),
  title TEXT NOT NULL,
  description TEXT,
  photos JSONB DEFAULT '[]'::jsonb, -- Array of photo URLs
  metadata JSONB DEFAULT '{}'::jsonb, -- Additional data (e.g., draw amount, progress percentage)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Draw Payment Requests table
CREATE TABLE IF NOT EXISTS draw_payment_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  homeowner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL,
  photos JSONB DEFAULT '[]'::jsonb, -- Photos supporting the draw request
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
  homeowner_notes TEXT,
  contractor_notes TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  rejected_at TIMESTAMP WITH TIME ZONE,
  rejected_reason TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  payment_transaction_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily Progress Reports table
CREATE TABLE IF NOT EXISTS daily_progress_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  contractor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  report_date DATE NOT NULL,
  hours_worked NUMERIC DEFAULT 0,
  progress_percentage INTEGER CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  work_completed TEXT NOT NULL,
  materials_used JSONB DEFAULT '[]'::jsonb,
  photos JSONB DEFAULT '[]'::jsonb,
  challenges_encountered TEXT,
  next_steps TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(job_id, report_date)
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_job_updates_job_id ON job_updates(job_id);
CREATE INDEX IF NOT EXISTS idx_job_updates_contractor_id ON job_updates(contractor_id);
CREATE INDEX IF NOT EXISTS idx_job_updates_type ON job_updates(update_type);
CREATE INDEX IF NOT EXISTS idx_job_updates_created_at ON job_updates(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_draw_payment_requests_job_id ON draw_payment_requests(job_id);
CREATE INDEX IF NOT EXISTS idx_draw_payment_requests_contractor_id ON draw_payment_requests(contractor_id);
CREATE INDEX IF NOT EXISTS idx_draw_payment_requests_homeowner_id ON draw_payment_requests(homeowner_id);
CREATE INDEX IF NOT EXISTS idx_draw_payment_requests_status ON draw_payment_requests(status);
CREATE INDEX IF NOT EXISTS idx_draw_payment_requests_created_at ON draw_payment_requests(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_daily_progress_reports_job_id ON daily_progress_reports(job_id);
CREATE INDEX IF NOT EXISTS idx_daily_progress_reports_contractor_id ON daily_progress_reports(contractor_id);
CREATE INDEX IF NOT EXISTS idx_daily_progress_reports_date ON daily_progress_reports(report_date DESC);

-- Add columns to jobs table for tracking
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS contractor_arrived_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS contractor_last_departure TIMESTAMP WITH TIME ZONE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS current_progress_percentage INTEGER DEFAULT 0 CHECK (current_progress_percentage >= 0 AND current_progress_percentage <= 100);
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS total_draw_payments NUMERIC DEFAULT 0;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS last_progress_report_date DATE;

-- Create a function to notify homeowners of job updates
CREATE OR REPLACE FUNCTION notify_job_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert notification for homeowner
  INSERT INTO notifications (
    user_id,
    type,
    title,
    message,
    data,
    created_at
  )
  SELECT 
    j.homeowner_id,
    CASE NEW.update_type
      WHEN 'arrival' THEN 'job_update'
      WHEN 'photo_upload' THEN 'job_photo'
      WHEN 'progress_report' THEN 'job_progress'
      WHEN 'draw_payment_request' THEN 'payment_request'
      ELSE 'job_update'
    END,
    NEW.title,
    COALESCE(NEW.description, NEW.title),
    jsonb_build_object(
      'job_id', NEW.job_id,
      'update_id', NEW.id,
      'update_type', NEW.update_type,
      'contractor_id', NEW.contractor_id
    ),
    NOW()
  FROM jobs j
  WHERE j.id = NEW.job_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for job updates
DROP TRIGGER IF EXISTS trigger_notify_job_update ON job_updates;
CREATE TRIGGER trigger_notify_job_update
  AFTER INSERT ON job_updates
  FOR EACH ROW
  EXECUTE FUNCTION notify_job_update();

-- Create a function to notify homeowner of draw payment requests
CREATE OR REPLACE FUNCTION notify_draw_payment_request()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'pending' THEN
    INSERT INTO notifications (
      user_id,
      type,
      title,
      message,
      data,
      created_at
    )
    VALUES (
      NEW.homeowner_id,
      'payment_request',
      'Draw Payment Request',
      format('Contractor requested $%s draw payment for job progress', NEW.amount),
      jsonb_build_object(
        'job_id', NEW.job_id,
        'draw_request_id', NEW.id,
        'amount', NEW.amount,
        'contractor_id', NEW.contractor_id
      ),
      NOW()
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for draw payment requests
DROP TRIGGER IF EXISTS trigger_notify_draw_payment ON draw_payment_requests;
CREATE TRIGGER trigger_notify_draw_payment
  AFTER INSERT ON draw_payment_requests
  FOR EACH ROW
  EXECUTE FUNCTION notify_draw_payment_request();

-- Add RLS policies (if using Row Level Security)
-- ALTER TABLE job_updates ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE draw_payment_requests ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE daily_progress_reports ENABLE ROW LEVEL SECURITY;

