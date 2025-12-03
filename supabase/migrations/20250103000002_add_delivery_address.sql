-- =============================================================================
-- Add Delivery Address Support for Pizza Rewards
-- =============================================================================
-- 
-- Users need a delivery address for pizza rewards.
-- This migration adds delivery_address field to users table.
-- =============================================================================

-- Add delivery_address column to users table
DO $$ 
BEGIN
  -- Add delivery_address if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='users' AND column_name='delivery_address') THEN
    ALTER TABLE users ADD COLUMN delivery_address JSONB;
  END IF;
  
  -- Add delivery_address_verified if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='users' AND column_name='delivery_address_verified') THEN
    ALTER TABLE users ADD COLUMN delivery_address_verified BOOLEAN DEFAULT FALSE;
  END IF;
  
  -- Add pizza_delivery_consent if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='users' AND column_name='pizza_delivery_consent') THEN
    ALTER TABLE users ADD COLUMN pizza_delivery_consent BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_delivery_address ON users USING GIN (delivery_address);

-- Add constraint to validate delivery_address structure when present
ALTER TABLE users 
  ADD CONSTRAINT check_delivery_address_structure 
  CHECK (
    delivery_address IS NULL OR (
      delivery_address ? 'street' AND
      delivery_address ? 'city' AND
      delivery_address ? 'state' AND
      (delivery_address ? 'zip' OR delivery_address ? 'postal_code')
    )
  );

-- Comment on columns
COMMENT ON COLUMN users.delivery_address IS 'Delivery address for pizza rewards. JSONB format: {street, city, state, zip/postal_code, apt/unit (optional)}';
COMMENT ON COLUMN users.delivery_address_verified IS 'Whether the delivery address has been verified/confirmed by the user';
COMMENT ON COLUMN users.pizza_delivery_consent IS 'User consent to receive pizza rewards at their delivery address';

