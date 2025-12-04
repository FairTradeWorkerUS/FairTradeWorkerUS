# 🚀 One-Command Setup Guide

**Goal**: Get FairTradeWorker fully functional in minimal steps

---

## Step 1: Download County Data (5 minutes)

**Easiest Method** - Use pre-formatted dataset:

1. Download from one of these sources:
   - **GitHub**: Search "us counties fips codes csv" on GitHub
   - **Kaggle**: https://www.kaggle.com/datasets/finnegannguyen/us-counties-population
   - **Census Bureau**: https://www.census.gov/data/datasets/time-series/demo/popest/2020s-counties.html

2. Save as: `data/us-counties-census-data.csv`

   **Required CSV format:**
   ```csv
   fips,county_name,state,population
   01001,Autauga,AL,58805
   01003,Baldwin,AL,231767
   ```

3. Generate SQL file:
   ```bash
   python scripts/generate_county_fips_data.py
   ```

   This creates: `supabase/migrations/20250103000003_load_all_counties.sql`

---

## Step 2: Run All Database Migrations (30 minutes)

**In Supabase SQL Editor, run in this order:**

1. `supabase/migrations/20250101000001_complete_schema.sql`
2. `supabase/migrations/20250101000000_add_scaling_indexes.sql`
3. `supabase/migrations/20250102000000_migrate_to_counties.sql`
4. `supabase/migrations/20250103000000_autonomous_engineering_team.sql`
5. `supabase/migrations/20250103000001_dominos_referral_engine.sql`
6. `supabase/migrations/20250103000002_add_delivery_address.sql`
7. `supabase/migrations/20250103000003_load_all_counties.sql` (generated file)

**Verify:**
```sql
SELECT COUNT(*) FROM territories; -- Should return 3,144
```

---

## Step 3: Set Up Environment Variables (20 minutes)

1. **Copy template:**
   ```bash
   cp env.example .env
   ```

2. **Fill in these REQUIRED variables:**

   **Supabase** (get from Supabase Dashboard → Settings → API):
   ```bash
   VITE_SUPABASE_URL=https://xxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...  # Service role, not anon!
   ```

   **JWT Secret** (generate):
   ```bash
   # Generate secret
   openssl rand -base64 32
   
   # Add to .env
   JWT_SECRET=<generated-secret>
   ```

   **Stripe** (get from Stripe Dashboard → Developers → API keys):
   ```bash
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

   **DoorDash** (get from https://developers.doordash.com):
   ```bash
   DOORDASH_CLIENT_ID=your_client_id
   DOORDASH_CLIENT_SECRET=your_client_secret
   ```

   **Optional but recommended:**
   ```bash
   GROQ_API_KEY=your_groq_key  # From https://console.groq.com
   VITE_UPSTASH_REDIS_REST_URL=https://...  # For rate limiting
   ```

---

## Step 4: Deploy Edge Functions (15 minutes)

```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref your-project-ref

# Deploy functions
supabase functions deploy trigger-weird-pizza

# Set secrets for function
supabase secrets set DOORDASH_CLIENT_ID=your_id
supabase secrets set DOORDASH_CLIENT_SECRET=your_secret
```

---

## Step 5: Configure Stripe Webhook (10 minutes)

1. **Go to Stripe Dashboard**: https://dashboard.stripe.com/webhooks
2. **Add endpoint**: `https://your-domain.vercel.app/api/webhooks/stripe`
3. **Select events:**
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.*`
   - `invoice.payment_*`
4. **Copy webhook secret**: `whsec_...`
5. **Add to .env**: `STRIPE_WEBHOOK_SECRET=whsec_...`

---

## Step 6: Verify Everything (10 minutes)

Run verification script:
```bash
python scripts/verify_setup.py
```

This checks:
- ✅ Environment variables set
- ✅ Migration files exist
- ✅ Edge functions exist
- ✅ County data loaded

---

## Step 7: Test the System (30 minutes)

1. **Test referral flow:**
   - Create test user A (referrer)
   - Create test user B with referral code (referee)
   - User B completes first job
   - Verify reward triggers

2. **Test DoorDash order:**
   - Add delivery address to referrer
   - Complete referral
   - Verify pizza order placed

3. **Test territory claiming:**
   - Claim a territory
   - Verify pricing calculated correctly
   - Check First 300 system works

---

## Quick Reference: All Required Services

| Service | Sign Up | Get Credentials | Time |
|---------|---------|-----------------|------|
| Supabase | https://supabase.com | Dashboard → Settings → API | 5 min |
| Stripe | https://stripe.com | Dashboard → Developers → API keys | 10 min |
| DoorDash | https://developers.doordash.com | Developer portal | 15 min |
| Groq | https://console.groq.com | Console → API keys | 5 min |
| Upstash | https://console.upstash.com | Dashboard → Redis | 5 min |

**Total external setup time: ~40 minutes**

---

## Troubleshooting

### County data not loading?
- Check CSV format matches expected columns
- Verify FIPS codes are 5 digits
- Check for SQL syntax errors

### Environment variables not working?
- Restart dev server after changing .env
- Check variable names match exactly
- Verify no spaces around `=`

### Edge function not deploying?
- Check Supabase CLI is installed and logged in
- Verify project is linked
- Check function code has no syntax errors

---

**Total Setup Time: 2-3 hours (if you have all API keys ready)**

**With API key setup: 3-4 hours**

