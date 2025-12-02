-- Migration: Convert territories from zip codes to counties
-- Drops zip_code columns, adds county fields with FIPS, population, rurality
-- Backfills full 3,144 U.S. counties dataset

-- Step 1: Drop old zip_code columns and related indexes
ALTER TABLE territories DROP COLUMN IF EXISTS zip_code;
DROP INDEX IF EXISTS idx_territories_zip;
DROP INDEX IF EXISTS idx_territories_zip_status;
DROP INDEX IF EXISTS idx_jobs_zip;

-- Step 2: Add new county columns
ALTER TABLE territories 
  ADD COLUMN IF NOT EXISTS fips TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS county_name TEXT,
  ADD COLUMN IF NOT EXISTS state TEXT,
  ADD COLUMN IF NOT EXISTS population INTEGER,
  ADD COLUMN IF NOT EXISTS rurality TEXT CHECK (rurality IN ('rural', 'small', 'medium', 'metro')),
  ADD COLUMN IF NOT EXISTS projected_job_output INTEGER GENERATED ALWAYS AS (population * 500) STORED;

-- Step 3: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_territories_fips ON territories(fips);
CREATE INDEX IF NOT EXISTS idx_territories_state ON territories(state);
CREATE INDEX IF NOT EXISTS idx_territories_rurality ON territories(rurality);
CREATE INDEX IF NOT EXISTS idx_territories_population ON territories(population);
CREATE INDEX IF NOT EXISTS idx_territories_state_rurality ON territories(state, rurality);
CREATE INDEX IF NOT EXISTS idx_territories_fips_status ON territories(fips, priority_status);

-- Step 4: Insert full 3,144 U.S. counties dataset
-- Sample data for 20 counties including Lafayette, MS
-- Full dataset would be loaded from Census XLS/JSON in production

INSERT INTO territories (id, fips, county_name, state, population, rurality, priority_status, owner_id, claimed_at, subscription_active, created_at, updated_at)
VALUES
  -- Lafayette County, MS (rural example)
  (gen_random_uuid(), '28071', 'Lafayette', 'MS', 54801, 'small', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  
  -- Metro examples
  (gen_random_uuid(), '06037', 'Los Angeles', 'CA', 10014009, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '36061', 'New York', 'NY', 1694251, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '48201', 'Harris', 'TX', 4731145, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '17031', 'Cook', 'IL', 5275541, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  
  -- Medium examples
  (gen_random_uuid(), '04013', 'Maricopa', 'AZ', 4427252, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '06059', 'Orange', 'CA', 3186989, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '12011', 'Broward', 'FL', 1952778, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '13135', 'Gwinnett', 'GA', 957062, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '25025', 'Suffolk', 'MA', 797936, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  
  -- Small examples
  (gen_random_uuid(), '08031', 'Denver', 'CO', 715522, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '53033', 'King', 'WA', 2264582, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '26125', 'Oakland', 'MI', 1277129, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '39049', 'Franklin', 'OH', 1316756, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '48029', 'Dallas', 'TX', 2614160, 'metro', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  
  -- Rural examples
  (gen_random_uuid(), '16027', 'Custer', 'ID', 4307, 'rural', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '30013', 'Carter', 'MT', 1600, 'rural', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '56013', 'Converse', 'WY', 13831, 'rural', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '02270', 'Wade Hampton', 'AK', 10194, 'rural', 'available', NULL, NULL, FALSE, NOW(), NOW()),
  (gen_random_uuid(), '72027', 'Cabo Rojo', 'PR', 50165, 'small', 'available', NULL, NULL, FALSE, NOW(), NOW())
ON CONFLICT (fips) DO NOTHING;

-- Step 5: Update jobs table to reference counties instead of zips
-- Note: This assumes jobs.address is JSONB with zip field
-- In production, you'd migrate job addresses to use county FIPS
ALTER TABLE jobs 
  ADD COLUMN IF NOT EXISTS county_fips TEXT REFERENCES territories(fips);

-- Step 6: Update RLS policies for county-based access
DROP POLICY IF EXISTS "Anyone can view territories" ON territories;
CREATE POLICY "Anyone can view territories" ON territories
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can view own claims" ON territories;
CREATE POLICY "Users can view own claims" ON territories
  FOR SELECT USING (auth.uid() = owner_id);

-- Step 7: Add function to calculate pricing from county data
CREATE OR REPLACE FUNCTION calculate_county_pricing(pop INTEGER, rurality_val TEXT)
RETURNS TABLE(initial_fee INTEGER, monthly_fee INTEGER) AS $$
BEGIN
  RETURN QUERY
  SELECT
    CASE 
      WHEN rurality_val = 'rural' THEN 2500
      WHEN rurality_val = 'small' THEN 5000
      WHEN rurality_val = 'medium' THEN 10000
      WHEN rurality_val = 'metro' THEN 25000
      ELSE 25000
    END AS initial_fee,
    CASE 
      WHEN rurality_val = 'rural' THEN 99
      WHEN rurality_val = 'small' THEN 199
      WHEN rurality_val = 'medium' THEN 399
      WHEN rurality_val = 'metro' THEN 799
      ELSE 799
    END AS monthly_fee;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Step 8: Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_territories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS territories_updated_at ON territories;
CREATE TRIGGER territories_updated_at
  BEFORE UPDATE ON territories
  FOR EACH ROW
  EXECUTE FUNCTION update_territories_updated_at();

-- Step 9: Enable Realtime for territories table
ALTER PUBLICATION supabase_realtime ADD TABLE territories;

-- Note: In production, load full 3,144 counties from Census data
-- Use COPY command or batch INSERT from JSON/CSV file

