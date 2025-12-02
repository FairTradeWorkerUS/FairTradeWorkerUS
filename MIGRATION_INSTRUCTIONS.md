# Site Update Instructions: Remove All Zip Code References

## Step 1: Search and Replace in Codebase

### 1.1 Replace zip_code references in TypeScript/TSX files

```bash
# Find all files with zip references
grep -r "zip" src/ --include="*.ts" --include="*.tsx" | grep -v "node_modules"

# Replace common patterns:
# - zip_code → fips
# - zipCode → fips
# - zip → fips (where it refers to territory, not address)
# - territory_zip → county_fips
```

**Files to update:**
- `src/lib/territory-data.ts` - Replace `TerritoryZip` interface with `County` interface
- `src/lib/territory-pricing.ts` - Replace `zip` parameter with `fips`
- `src/lib/territory-validation.ts` - Update validation to use FIPS
- `src/components/TerritoryMapPage.tsx` - Replace all zip references
- `src/components/TerritoriesOverview.tsx` - Replace zip with fips
- `src/components/RealTimeTerritoryMap.tsx` - Update to use counties
- Any other territory-related components

### 1.2 Update Type Definitions

**In `src/lib/types.ts` or similar:**
```typescript
// OLD
interface Territory {
  zip: string;
  // ...
}

// NEW
interface County {
  fips: string;
  county_name: string;
  state: string;
  population: number;
  rurality: 'rural' | 'small' | 'medium' | 'metro';
  projected_job_output: number;
  // ...
}
```

### 1.3 Update API Routes

**In `api/territories/route.ts`:**
- Replace `zip_code` queries with `fips`
- Update request/response types
- Update validation logic

**In `api/territories/available/route.ts`:**
- Replace zip filtering with fips/county filtering
- Update response structure

## Step 2: Database Schema Updates

### 2.1 Run Migration Script

```bash
# Execute the migration SQL
psql -h [host] -U [user] -d [database] -f supabase/migrations/20250102000000_migrate_to_counties.sql
```

### 2.2 Verify Migration

```sql
-- Check that zip_code column is removed
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'territories' AND column_name = 'zip_code';
-- Should return 0 rows

-- Check that new columns exist
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'territories' 
AND column_name IN ('fips', 'county_name', 'state', 'population', 'rurality', 'projected_job_output');
-- Should return 6 rows
```

### 2.3 Update Jobs Table

```sql
-- Add county_fips to jobs if not exists
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS county_fips TEXT REFERENCES territories(fips);

-- Migrate existing job addresses (if needed)
-- This depends on your address structure
-- You may need to map zip codes to counties using a lookup table
```

## Step 3: Update Forms and Inputs

### 3.1 Territory Selection Forms

**Replace zip code inputs with county selection:**
- Change dropdowns from zip codes to county names
- Update autocomplete/search to use county names + FIPS
- Update validation to check FIPS format (5 digits)

### 3.2 Job Posting Forms

**Update address fields:**
- Keep zip code for addresses (still needed for mailing)
- Add county selection for territory assignment
- Update job-territory matching logic to use county_fips

## Step 4: Update Queries and Filters

### 4.1 Replace Territory Queries

**Before:**
```typescript
const { data } = await supabase
  .from('territories')
  .select('*')
  .eq('zip_code', zip);
```

**After:**
```typescript
const { data } = await supabase
  .from('territories')
  .select('*')
  .eq('fips', fips);
```

### 4.2 Update Filter Logic

**Replace zip-based filters with:**
- State filter (already exists)
- County name search
- FIPS code search
- Rurality filter
- Population range filter

## Step 5: Update Map Components

### 5.1 GeoJSON Data

- Replace zip code GeoJSON with county boundaries
- Load county GeoJSON from Census or similar source
- Update map click handlers to use FIPS instead of zip

### 5.2 Territory Markers

- Update marker data structure
- Change popup content to show county name + FIPS
- Update color coding logic (if needed)

## Step 6: Update First 300 System

### 6.1 KV Storage Keys

**In `src/lib/first300.ts`:**
```typescript
// OLD
const claims = await kvWrapper.get<First300Claim[]>('first300-claimed-zips');

// NEW
const claims = await kvWrapper.get<First300Claim[]>('first300-claimed-counties');
```

### 6.2 Claim Interface

**Update `First300Claim` interface:**
```typescript
interface First300Claim {
  fips: string;  // Changed from zip
  userId: string;
  entityHash: string;
  claimedAt: Date;
  priorityStatus: 'first_priority' | 'second_priority';
}
```

## Step 7: Update Pricing Logic

### 7.1 Territory Pricing Function

**In `src/lib/territory-pricing.ts`:**
- Replace `zip` parameter with `fips`
- Update function to fetch county data by FIPS
- Use county.rurality and county.population for pricing

### 7.2 Pricing Calculation

**Ensure pricing uses county data:**
```typescript
const pricing = {
  rural: { initial: 2500, monthly: 99 },
  small: { initial: 5000, monthly: 199 },
  medium: { initial: 10000, monthly: 399 },
  metro: { initial: 25000, monthly: 799 }
};
```

## Step 8: Update Display Components

### 8.1 Territory Cards

- Replace zip display with county name + state
- Add FIPS code display
- Show population and rurality
- Update pricing display

### 8.2 Territory Lists

- Update list item structure
- Change sorting/filtering to use county fields
- Update search to work with county names

## Step 9: Testing Checklist

- [ ] All territory queries use FIPS instead of zip
- [ ] Map displays counties correctly
- [ ] Filtering works with new fields
- [ ] Claim process uses FIPS
- [ ] First 300 system tracks counties
- [ ] Pricing calculates from county data
- [ ] Realtime updates work with new schema
- [ ] No console errors related to zip_code
- [ ] Database migration completed successfully
- [ ] All indexes created and working

## Step 10: Cleanup

### 10.1 Remove Old Files

- Delete zip code data files if they exist
- Remove territory-zip mapping files
- Clean up unused zip-related utilities

### 10.2 Update Documentation

- Update API documentation
- Update component documentation
- Update user-facing help text
- Update README files

## Important Notes

1. **Address Zip Codes**: Keep zip codes in address fields (jobs, users, etc.) - only territory system uses counties
2. **Backward Compatibility**: If you have existing claims with zip codes, you'll need a migration script to map them to counties
3. **GeoJSON**: You'll need to source county boundary GeoJSON data (Census TIGER/Line files work well)
4. **Performance**: The new indexes should handle filtering efficiently, but monitor query performance after migration

