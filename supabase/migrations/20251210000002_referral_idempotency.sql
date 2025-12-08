-- CRM-Forged C07: Referral duplicate credit prevention
-- Unique constraint on (referrer_id, referral_code, saga_id) ensures idempotency

-- Add unique constraint to referral_ledger (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'uq_referral_ledger_code_saga'
  ) THEN
    ALTER TABLE referral_ledger
    ADD CONSTRAINT uq_referral_ledger_code_saga
    UNIQUE (referrer_id, referral_code, saga_id);
  END IF;
END $$;

-- Function to credit referral with idempotency
CREATE OR REPLACE FUNCTION credit_referral(
  p_referrer_id UUID,
  p_referral_code TEXT,
  p_saga_id UUID,
  p_amount_cents BIGINT,
  p_reason TEXT
) RETURNS TABLE(
  success BOOLEAN,
  ledger_id UUID,
  already_credited BOOLEAN
) AS $$
DECLARE
  v_ledger_id UUID;
  v_existing UUID;
BEGIN
  -- Check if already credited (idempotency check)
  SELECT id INTO v_existing
  FROM referral_ledger
  WHERE referrer_id = p_referrer_id
    AND referral_code = p_referral_code
    AND saga_id = p_saga_id
  LIMIT 1;

  -- If exists, return existing row
  IF v_existing IS NOT NULL THEN
    RETURN QUERY SELECT true, v_existing, true;
    RETURN;
  END IF;

  -- Insert new credit
  INSERT INTO referral_ledger (
    referrer_id,
    referral_code,
    saga_id,
    amount_cents,
    reason,
    created_at
  )
  VALUES (
    p_referrer_id,
    p_referral_code,
    p_saga_id,
    p_amount_cents,
    p_reason,
    NOW()
  )
  ON CONFLICT (referrer_id, referral_code, saga_id) DO NOTHING
  RETURNING id INTO v_ledger_id;

  -- If insert succeeded
  IF v_ledger_id IS NOT NULL THEN
    RETURN QUERY SELECT true, v_ledger_id, false;
  ELSE
    -- Conflict occurred (race condition) - fetch existing
    SELECT id INTO v_existing
    FROM referral_ledger
    WHERE referrer_id = p_referrer_id
      AND referral_code = p_referral_code
      AND saga_id = p_saga_id
    LIMIT 1;
    
    RETURN QUERY SELECT true, v_existing, true;
  END IF;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION credit_referral IS 'CRM-Forged C07: Idempotent referral credit - prevents duplicates via unique constraint';
