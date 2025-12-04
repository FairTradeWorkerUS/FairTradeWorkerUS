# 🚀 FairTradeWorker - Master Setup Guide

**Status**: Ready to Deploy  
**Total Setup Time**: 2-4 hours  
**This guide covers EVERYTHING you need**

---

## 📋 What You'll Need

### Accounts to Create (Free tiers work):
- [ ] Supabase account
- [ ] Stripe account  
- [ ] DoorDash Developer account
- [ ] Groq account (free tier)
- [ ] Upstash Redis account (free tier)
- [ ] GitHub account (you have this)

### Estimated Time:
- Account setup: 30 minutes
- Database setup: 1 hour
- Configuration: 1 hour
- Testing: 30 minutes

---

## 🔴 PHASE 1: Database Setup (1 hour)

### Step 1: Run All Migrations (30 minutes)

**Location**: Supabase Dashboard → SQL Editor

**Run these files IN ORDER:**

```sql
1. supabase/migrations/20250101000001_complete_schema.sql
   → Creates base tables (users, jobs, bids, etc.)

2. supabase/migrations/20250101000000_add_scaling_indexes.sql
   → Adds performance indexes

3. supabase/migrations/20250102000000_migrate_to_counties.sql
   → Converts territories to county-based system

4. supabase/migrations/20250103000000_autonomous_engineering_team.sql
   → Creates AI team tables

5. supabase/migrations/20250103000001_dominos_referral_engine.sql
   → Creates referral system tables

6. supabase/migrations/20250103000002_add_delivery_address.sql
   → Adds delivery address fields to users

7. supabase/migrations/20250103000003_load_all_counties.sql
   → Loads all 3,144 counties (generate first - see Step 2)
```

**Verify after each migration:**
- Check "Success" message
- No error messages
- Tables appear in Database → Tables

---

### Step 2: Load County FIPS Data (30 minutes) ⚠️ CRITICAL

**You need all 3,144 U.S. counties loaded.**

#### Option A: Quick Download (Recommended)

1. **Download pre-formatted CSV:**
   - Search GitHub: "us counties fips codes csv"
   - Or use: https://www.kaggle.com/datasets/finnegannguyen/us-counties-population
   - Save as: `data/us-counties-census-data.csv`

2. **Generate SQL file:**
   ```bash
   python scripts/generate_county_fips_data.py
   ```
   This creates: `supabase/migrations/20250103000003_load_all_counties.sql`

3. **Load in Supabase:**
   - Open SQL file in Supabase SQL Editor
   - Run the migration
   - Verify: `SELECT COUNT(*) FROM territories;` → Should return 3,144

#### Option B: Manual from Census Bureau

1. **Download from Census:**
   - Go to: https://www.census.gov/data/datasets/time-series/demo/popest/2020s-counties.html
   - Download: `CO-EST2022-ALLDATA.csv`

2. **Extract columns:**
   - GEOID → fips (5-digit)
   - NAME → county_name
   - STNAME → state (convert to 2-letter)
   - POPESTIMATE2022 → population

3. **Format CSV:**
   ```csv
   fips,county_name,state,population
   01001,Autauga,AL,58805
   ```

4. **Generate SQL** (use script above)

#### Option C: Use Provided Sample (Temporary)

- Migration already has 20 sample counties
- System will work but only has limited territories
- Load full dataset later when ready

**Verification:**
```sql
-- Should return 3,144
SELECT COUNT(*) FROM territories;

-- Check by state
SELECT state, COUNT(*) FROM territories GROUP BY state;

-- Check rurality distribution
SELECT rurality, COUNT(*) FROM territories GROUP BY rurality;
```

---

## 🔴 PHASE 2: Environment Setup (1 hour)

### Step 3: Create Supabase Project (10 minutes)

1. **Sign up**: https://supabase.com/dashboard
2. **Create project**:
   - Name: `fairtradeworker`
   - Password: (create strong password)
   - Region: (choose closest)
3. **Get credentials** (Settings → API):
   - Project URL: `https://xxx.supabase.co`
   - anon public key: `eyJ...`
   - service_role key: `eyJ...` (keep secret!)

---

### Step 4: Configure Environment Variables (20 minutes)

1. **Create `.env` file:**
   ```bash
   cp env.example .env
   ```

2. **Fill in REQUIRED variables:**

   **Supabase:**
   ```bash
   VITE_SUPABASE_URL=https://xxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...  # Service role key!
   ```

   **JWT Secret:**
   ```bash
   # Generate with:
   openssl rand -base64 32
   
   # Or use online generator
   JWT_SECRET=<generated-secret>
   ```

   **Stripe** (see Step 5):
   ```bash
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

   **DoorDash** (see Step 6):
   ```bash
   DOORDASH_CLIENT_ID=your_client_id
   DOORDASH_CLIENT_SECRET=your_client_secret
   ```

   **Optional but recommended:**
   ```bash
   GROQ_API_KEY=your_key  # From https://console.groq.com
   VITE_UPSTASH_REDIS_REST_URL=https://...
   VITE_UPSTASH_REDIS_REST_TOKEN=...
   ```

---

### Step 5: Stripe Setup (20 minutes)

1. **Create account**: https://stripe.com
   - Use test mode initially
   - Complete business verification later

2. **Get API keys** (Developers → API keys):
   - Publishable key: `pk_test_...`
   - Secret key: `sk_test_...`

3. **Create products**:
   - Product: "First Priority Territory"
   - Create monthly subscription price
   - Copy Price ID: `price_...`

4. **Set up webhook**:
   - Go to: Developers → Webhooks
   - Add endpoint: `https://your-domain.vercel.app/api/webhooks/stripe`
   - Events: `payment_intent.*`, `customer.subscription.*`, `invoice.*`
   - Copy secret: `whsec_...`

5. **Add to `.env`:**
   ```bash
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_FIRST_PRIORITY_PRICE_ID=price_...
   ```

---

### Step 6: DoorDash Developer Account (15 minutes)

1. **Sign up**: https://developers.doordash.com
   - Approval takes hours to days
   - Use business email

2. **Create application**:
   - Name: "FairTradeWorker"
   - Get credentials:
     - Client ID
     - Client Secret

3. **Add to `.env`:**
   ```bash
   DOORDASH_CLIENT_ID=your_client_id
   DOORDASH_CLIENT_SECRET=your_client_secret
   ```

**Note**: If DoorDash approval pending, system will use gift card fallback.

---

### Step 7: Deploy Edge Functions (15 minutes)

**Install Supabase CLI:**
```bash
npm install -g supabase
```

**Login:**
```bash
supabase login
```

**Link project:**
```bash
supabase link --project-ref your-project-ref
```

**Deploy functions:**
```bash
supabase functions deploy trigger-weird-pizza
```

**Set secrets:**
```bash
supabase secrets set DOORDASH_CLIENT_ID=your_id
supabase secrets set DOORDASH_CLIENT_SECRET=your_secret
supabase secrets set SUPABASE_URL=https://xxx.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_key
```

**Verify:**
- Check Supabase Dashboard → Edge Functions
- Function should appear and be deployable

---

### Step 8: GitHub Secrets (10 minutes)

**Go to**: GitHub → Settings → Secrets → Actions

**Add:**
```bash
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_key
GROQ_API_KEY=your_groq_key
SLACK_WEBHOOK=https://... (optional)
```

**Variables** (Settings → Variables):
```bash
SITE_URL=https://fairtradeworker.com (optional)
```

---

### Step 9: Optional Services Setup

**Groq API** (5 minutes):
- Sign up: https://console.groq.com
- Get free API key
- Add to env: `GROQ_API_KEY=...`

**Upstash Redis** (10 minutes):
- Sign up: https://console.upstash.com
- Create database
- Get REST URL + Token
- Add to env

**Sentry** (5 minutes):
- Sign up: https://sentry.io
- Create React project
- Get DSN
- Add to env

---

## 🟡 PHASE 3: Testing & Verification (30 minutes)

### Step 10: Run Verification Script

```bash
python scripts/verify_setup.py
```

**Checks:**
- ✅ Environment variables set
- ✅ Migration files exist
- ✅ Edge functions exist
- ✅ County data loaded

---

### Step 11: Test Core Features

1. **Test Referral Flow:**
   - Create user A (referrer)
   - User B signs up with referral code
   - User B completes first job
   - Verify reward triggers

2. **Test DoorDash Pizza:**
   - Add delivery address to referrer
   - Complete referral
   - Verify pizza order placed

3. **Test Territory Claiming:**
   - Claim a territory
   - Verify pricing
   - Check First 300 system

---

## ✅ Final Checklist

**Before going live, verify:**

- [ ] All 7 database migrations run successfully
- [ ] All 3,144 counties loaded (or at least sample data)
- [ ] All environment variables set (local + production)
- [ ] Edge function `trigger-weird-pizza` deployed
- [ ] Stripe webhook configured and tested
- [ ] DoorDash credentials added (or using fallback)
- [ ] Referral reward flow tested
- [ ] Address validation working
- [ ] Payment flow works
- [ ] Territory claiming works
- [ ] GitHub Actions workflows configured

---

## 📚 Reference Files

- **Complete Checklist**: `COMPLETE_SETUP_CHECKLIST.md`
- **One-Command Setup**: `scripts/ONE_COMMAND_SETUP.md`
- **County Data Guide**: `scripts/download_county_data.md`
- **Verification Script**: `scripts/verify_setup.py`
- **Database Setup**: `scripts/setup_database.ps1` (PowerShell)

---

## 🆘 Troubleshooting

### Migration fails?
- Check SQL syntax
- Verify previous migrations ran
- Check Supabase logs

### County data not loading?
- Verify CSV format matches expected columns
- Check FIPS codes are 5 digits
- Test with small batch first

### Environment variables not working?
- Restart dev server after changing `.env`
- Check variable names match exactly
- Verify no quotes around values

### Edge function not deploying?
- Check Supabase CLI installed
- Verify logged in: `supabase projects list`
- Check function code syntax

---

**You got this! Follow the phases in order, and you'll be fully functional in 2-4 hours.** 🚀

