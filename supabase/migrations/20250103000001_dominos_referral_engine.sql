-- =============================================================================
-- Domino's Referral Engine - Zero-Budget, Self-Funding, Legally Bulletproof
-- =============================================================================
-- 
-- When a referred user completes their FIRST paid job:
-- - Contractor referral → $100 to referrer + $15 Domino's pizza
-- - Homeowner referral → $50 account credit + $15 Domino's pizza
-- 
-- All funded from the $20 platform fee. Self-funding, zero budget needed.
-- =============================================================================

-- Create referrals table if it doesn't exist
CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referrer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referral_code TEXT NOT NULL,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('contractor', 'homeowner')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rewarded')),
  reward_amount NUMERIC DEFAULT 0,
  pizza_sent BOOLEAN DEFAULT FALSE,
  pizza_order_id TEXT,
  pizza_delivery_status TEXT,
  first_job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  rewarded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(referrer_id, referee_id)
);

-- Add columns if table already exists (for backwards compatibility)
DO $$ 
BEGIN
  -- Add reward_type if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='referrals' AND column_name='reward_type') THEN
    ALTER TABLE referrals ADD COLUMN reward_type TEXT CHECK (reward_type IN ('contractor', 'homeowner'));
    -- Set default based on referee role (will need to update based on user role)
    ALTER TABLE referrals ADD CONSTRAINT check_reward_type CHECK (reward_type IN ('contractor', 'homeowner'));
  END IF;
  
  -- Add pizza_sent if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='referrals' AND column_name='pizza_sent') THEN
    ALTER TABLE referrals ADD COLUMN pizza_sent BOOLEAN DEFAULT FALSE;
  END IF;
  
  -- Add pizza_order_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='referrals' AND column_name='pizza_order_id') THEN
    ALTER TABLE referrals ADD COLUMN pizza_order_id TEXT;
  END IF;
  
  -- Add pizza_delivery_status if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='referrals' AND column_name='pizza_delivery_status') THEN
    ALTER TABLE referrals ADD COLUMN pizza_delivery_status TEXT;
  END IF;
  
  -- Add first_job_id if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='referrals' AND column_name='first_job_id') THEN
    ALTER TABLE referrals ADD COLUMN first_job_id UUID REFERENCES jobs(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Create Domino's gift card balance table (self-funding)
CREATE TABLE IF NOT EXISTS dominos_balance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  balance NUMERIC DEFAULT 0 CHECK (balance >= 0),
  last_top_up TIMESTAMP WITH TIME ZONE,
  last_top_up_amount NUMERIC DEFAULT 0,
  total_spent NUMERIC DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- Single row table
  CONSTRAINT single_row CHECK (id = '00000000-0000-0000-0000-000000000000'::uuid)
);

-- Initialize balance if empty
INSERT INTO dominos_balance (id, balance) 
VALUES ('00000000-0000-0000-0000-000000000000'::uuid, 0)
ON CONFLICT (id) DO NOTHING;

-- Create pizza orders tracking table
CREATE TABLE IF NOT EXISTS dominos_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referral_id UUID REFERENCES referrals(id) ON DELETE CASCADE,
  order_id TEXT UNIQUE,
  amount NUMERIC NOT NULL DEFAULT 15.00,
  delivery_address JSONB NOT NULL,
  special_instructions TEXT NOT NULL DEFAULT 'Write on the box lid: www.fairtradeworker.com – zero platform fees, pros keep 100%',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ordered', 'preparing', 'baking', 'quality_check', 'out_for_delivery', 'delivered', 'failed')),
  estimated_delivery_time TIMESTAMP WITH TIME ZONE,
  tracking_url TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referee ON referrals(referee_id);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);
CREATE INDEX IF NOT EXISTS idx_referrals_pizza_sent ON referrals(pizza_sent);
CREATE INDEX IF NOT EXISTS idx_dominos_orders_referral ON dominos_orders(referral_id);
CREATE INDEX IF NOT EXISTS idx_dominos_orders_status ON dominos_orders(status);

-- Function to check if this is user's first paid job
CREATE OR REPLACE FUNCTION is_first_paid_job(user_id UUID, job_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if this user has any other completed paid jobs
  RETURN NOT EXISTS (
    SELECT 1 FROM jobs j
    INNER JOIN payments p ON p.metadata->>'job_id' = j.id::text
    WHERE (
      (j.homeowner_id = user_id AND j.status = 'completed') OR
      (j.contractor_id = user_id AND j.status = 'completed')
    )
    AND p.status = 'completed'
    AND j.id != is_first_paid_job.job_id
  );
END;
$$ LANGUAGE plpgsql;

-- Function to get referrer for a user
CREATE OR REPLACE FUNCTION get_referrer_for_user(user_id UUID)
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT referrer_id 
    FROM referrals 
    WHERE referee_id = get_referrer_for_user.user_id 
      AND status = 'pending'
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql;

-- Function to determine reward type based on user role
CREATE OR REPLACE FUNCTION get_reward_type_for_user(user_id UUID)
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT CASE 
      WHEN role = 'contractor' THEN 'contractor'
      ELSE 'homeowner'
    END
    FROM users
    WHERE id = get_reward_type_for_user.user_id
  );
END;
$$ LANGUAGE plpgsql;

-- Trigger function: When payment completes, check for referral rewards
CREATE OR REPLACE FUNCTION trigger_referral_reward()
RETURNS TRIGGER AS $$
DECLARE
  job_record RECORD;
  referral_record RECORD;
  reward_amount NUMERIC;
  reward_type TEXT;
  is_first_job BOOLEAN;
BEGIN
  -- Only process completed payments for jobs
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Get job from metadata
    IF NEW.metadata->>'job_id' IS NOT NULL THEN
      SELECT * INTO job_record
      FROM jobs
      WHERE id::text = NEW.metadata->>'job_id';
      
      IF job_record.id IS NOT NULL THEN
        -- Check if this is homeowner's first paid job
        IF job_record.homeowner_id IS NOT NULL THEN
          SELECT is_first_paid_job(job_record.homeowner_id, job_record.id) INTO is_first_job;
          
          IF is_first_job THEN
            -- Get referral
            SELECT * INTO referral_record
            FROM referrals
            WHERE referee_id = job_record.homeowner_id
              AND status = 'pending'
            LIMIT 1;
            
            IF referral_record.id IS NOT NULL THEN
              -- Get reward type
              reward_type := get_reward_type_for_user(job_record.homeowner_id);
              
              -- Set reward amount based on type
              reward_amount := CASE 
                WHEN reward_type = 'contractor' THEN 100.00
                ELSE 50.00
              END;
              
              -- Update referral
              UPDATE referrals
              SET 
                status = 'completed',
                reward_type = reward_type,
                reward_amount = reward_amount,
                first_job_id = job_record.id,
                completed_at = NOW(),
                updated_at = NOW()
              WHERE id = referral_record.id;
              
              -- Trigger Supabase Edge Function (will be called from API)
              PERFORM net.http_post(
                url := current_setting('app.supabase_url') || '/functions/v1/send-dominos-reward',
                headers := jsonb_build_object(
                  'Content-Type', 'application/json',
                  'Authorization', 'Bearer ' || current_setting('app.supabase_anon_key')
                ),
                body := jsonb_build_object(
                  'referral_id', referral_record.id::text,
                  'job_id', job_record.id::text,
                  'referrer_id', referral_record.referrer_id::text,
                  'reward_type', reward_type,
                  'reward_amount', reward_amount
                )
              );
            END IF;
          END IF;
        END IF;
      END IF;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on payments table
DROP TRIGGER IF EXISTS payment_referral_reward ON payments;
CREATE TRIGGER payment_referral_reward
  AFTER UPDATE ON payments
  FOR EACH ROW
  WHEN (NEW.status = 'completed' AND OLD.status != 'completed')
  EXECUTE FUNCTION trigger_referral_reward();

-- RLS Policies
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominos_balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominos_orders ENABLE ROW LEVEL SECURITY;

-- Users can view their own referrals
CREATE POLICY "Users can view own referrals" ON referrals
  FOR SELECT USING (auth.uid()::text = referrer_id::text OR auth.uid()::text = referee_id::text);

-- Service role has full access
CREATE POLICY "Service role full access on referrals" ON referrals
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on dominos_balance" ON dominos_balance
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on dominos_orders" ON dominos_orders
  FOR ALL USING (auth.role() = 'service_role');

COMMENT ON TABLE referrals IS 'Referral tracking with Domino''s pizza rewards - self-funding from platform fees';
COMMENT ON TABLE dominos_balance IS 'Self-funding Domino''s gift card balance - topped up from $20 platform fees';
COMMENT ON TABLE dominos_orders IS 'Tracks all Domino''s pizza orders for referral rewards';

