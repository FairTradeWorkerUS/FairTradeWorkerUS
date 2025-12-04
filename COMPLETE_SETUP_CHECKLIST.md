# 🚀 FairTradeWorker - Complete Setup Checklist

**Last Updated**: January 2025  
**Priority**: High → Low  
**Estimated Total Time**: 4-6 hours

---

## 🔴 CRITICAL PRIORITY - Must Do First (Blocks Everything)

### 1. Database Setup - Run All Migrations (30 minutes)

**Location**: Supabase SQL Editor

**Run in this exact order:**

1. **Base Schema** (Required for everything)
   ```sql
   -- File: supabase/migrations/20250101000001_complete_schema.sql
   -- Creates: users, jobs, bids, messages, territories, notifications, payments, subscriptions
   -- Run this FIRST
   ```

2. **Scaling Indexes** (Performance)
   ```sql
   -- File: supabase/migrations/20250101000000_add_scaling_indexes.sql
   -- Adds performance indexes
   ```

3. **Territory FIPS Data** (Required for territory system)
   ```sql
   -- File: supabase/migrations/20250102000000_migrate_to_counties.sql
   -- Converts territories from zip codes to counties with FIPS codes
   -- IMPORTANT: This only has sample data (20 counties)
   -- You need to load full 3,144 U.S. counties dataset
   ```

4. **Autonomous Engineering Team** (Optional but recommended)
   ```sql
   -- File: supabase/migrations/20250103000000_autonomous_engineering_team.sql
   -- Creates: agent_tasks, agent_activity_log, approval_queue, design_refresh_log, agent_health_metrics
   ```

5. **Domino's Referral Engine** (Required for referral system)
   ```sql
   -- File: supabase/migrations/20250103000001_dominos_referral_engine.sql
   -- Creates: referrals, dominos_balance, dominos_orders tables
   ```

6. **Delivery Address Support** (Required for pizza rewards)
   ```sql
   -- File: supabase/migrations/20250103000002_add_delivery_address.sql
   -- Adds: delivery_address, delivery_address_verified, pizza_delivery_consent to users table
   ```

**Verification Checklist:**
- [ ] All 6 migrations run successfully
- [ ] Check tables exist: `users`, `jobs`, `bids`, `messages`, `territories`, `notifications`, `payments`, `subscriptions`, `referrals`, `dominos_balance`, `dominos_orders`, `agent_tasks`
- [ ] Check `users` table has: `delivery_address`, `delivery_address_verified`, `pizza_delivery_consent`
- [ ] Check `territories` table has: `fips`, `county_name`, `state`, `population`, `rurality`

---

### 2. Territory FIPS Data Installation (45 minutes) ⚠️ CRITICAL

**Current Status**: Migration has sample data (20 counties). You need ALL 3,144 U.S. counties.

**Steps:**

1. **Get County Data** (Choose one method):

   **Option A: Census Bureau (Recommended)**
   - Go to: https://www.census.gov/data/datasets/time-series/demo/popest/2020s-counties.html
   - Download: County population estimates (2022 or latest)
   - Format: CSV or Excel

   **Option B: Use Pre-built Dataset**
   - Search: "US counties FIPS codes dataset CSV"
   - Download from: Census Bureau, GitHub, or data.gov
   - Ensure it has: FIPS code, county name, state, population

2. **Format Data for SQL**:

   Required fields:
   - `fips` (5-digit code, e.g., '01001')
   - `county_name` (e.g., 'Autauga')
   - `state` (2-letter code, e.g., 'AL')
   - `population` (integer, 2022 estimate)
   - `rurality` ('rural' <50K, 'small' 50K-150K, 'medium' 150K-500K, 'metro' >500K)

3. **Create SQL Insert Script**:

   ```sql
   -- Template (repeat for all 3,144 counties):
   INSERT INTO territories (id, fips, county_name, state, population, rurality, priority_status, owner_id, claimed_at, subscription_active, created_at, updated_at)
   VALUES
     (gen_random_uuid(), '01001', 'Autauga', 'AL', 58805, 'small', 'available', NULL, NULL, FALSE, NOW(), NOW()),
     (gen_random_uuid(), '01003', 'Baldwin', 'AL', 231767, 'medium', 'available', NULL, NULL, FALSE, NOW(), NOW()),
     -- ... continue for all 3,144 counties
   ON CONFLICT (fips) DO NOTHING;
   ```

4. **Load Data**:

   **Method 1: SQL Editor (Small batches)**
   - Split into batches of 100-200 counties
   - Run each batch in Supabase SQL Editor
   - Verify each batch loads successfully

   **Method 2: CSV Import (Faster)**
   - Export to CSV with columns: fips, county_name, state, population, rurality
   - Use Supabase Table Editor → Import CSV
   - Map columns correctly

   **Method 3: Python Script (Automated)**
   ```python
   # Create script to read CSV and generate SQL
   import csv
   import uuid
   
   with open('counties.csv', 'r') as f:
       reader = csv.DictReader(f)
       for row in reader:
           print(f"(gen_random_uuid(), '{row['fips']}', '{row['county_name']}', '{row['state']}', {row['population']}, '{row['rurality']}', 'available', NULL, NULL, FALSE, NOW(), NOW()),")
   ```

5. **Verify Installation**:
   ```sql
   -- Check total count (should be 3,144)
   SELECT COUNT(*) FROM territories;
   
   -- Check by state
   SELECT state, COUNT(*) FROM territories GROUP BY state ORDER BY state;
   
   -- Check rurality distribution
   SELECT rurality, COUNT(*) FROM territories GROUP BY rurality;
   ```

**Files to Create/Update:**
- [ ] Create `data/us-counties-full-dataset.sql` with all 3,144 counties
- [ ] Or create CSV file: `data/us-counties-full-dataset.csv`
- [ ] Run import in Supabase

**Time Estimate**: 45 minutes (if using pre-formatted data) or 2-3 hours (if formatting from scratch)

---

### 3. Environment Variables Setup (20 minutes)

**Location**: 
- Local: `.env` file (copy from `env.example`)
- Production: Vercel/GitHub Secrets

**Required Variables** (Minimum to run):

```bash
# Supabase (CRITICAL - Required for everything)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... # Server-side only!

# JWT Secret (CRITICAL - Required for auth)
JWT_SECRET=your-secure-jwt-secret-key-here
# Generate with: openssl rand -base64 32
```

**High Priority** (Required for core features):

```bash
# Stripe (Required for payments)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Upstash Redis (Required for rate limiting)
VITE_UPSTASH_REDIS_REST_URL=https://your-redis-id.upstash.io
VITE_UPSTASH_REDIS_REST_TOKEN=your-redis-token
UPSTASH_REDIS_REST_URL=https://your-redis-id.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token
```

**Medium Priority** (Required for specific features):

```bash
# DoorDash (Required for pizza rewards)
DOORDASH_CLIENT_ID=your_doordash_client_id
DOORDASH_CLIENT_SECRET=your_doordash_client_secret

# Groq (Required for autonomous engineering team)
GROQ_API_KEY=your_groq_api_key

# Trueway Routing API (Required for route optimization)
VITE_TRUEWAY_API_KEY=your_trueway_api_key
```

**Low Priority** (Optional but recommended):

```bash
# Sentry (Monitoring)
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# HuggingFace (AI vision)
VITE_HUGGINGFACE_TOKEN=your_hf_token

# KV Proxy Toggle
VITE_USE_KV_PROXY=true
```

**Setup Steps:**
1. [ ] Copy `env.example` to `.env`
2. [ ] Fill in Supabase credentials (get from Supabase dashboard)
3. [ ] Generate JWT_SECRET: `openssl rand -base64 32`
4. [ ] Add Stripe keys (get from Stripe dashboard)
5. [ ] Add Upstash Redis credentials (get from Upstash dashboard)
6. [ ] Add DoorDash credentials (get from DoorDash developers portal)
7. [ ] Add other API keys as needed

---

### 4. Supabase Edge Functions Deployment (15 minutes)

**Functions to Deploy:**

1. **trigger-weird-pizza** (Required for DoorDash pizza rewards)
   ```bash
   supabase functions deploy trigger-weird-pizza
   ```
   - [ ] Deploy function
   - [ ] Set environment variables:
     - `DOORDASH_CLIENT_ID`
     - `DOORDASH_CLIENT_SECRET`
     - `SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`

2. **claim_territory** (If using edge function for territory claims)
   ```bash
   supabase functions deploy claim_territory
   ```

3. **send-dominos-reward** (Legacy - can be deprecated if using DoorDash)
   - [ ] Optional: Keep for fallback or remove

**Verification:**
- [ ] Functions appear in Supabase dashboard
- [ ] Test function endpoints
- [ ] Check function logs for errors

---

### 5. Stripe Webhook Configuration (10 minutes)

**Required for**: Payment processing, referral rewards

**Steps:**

1. **Get Webhook Secret**:
   - Go to: https://dashboard.stripe.com/webhooks
   - Click "Add endpoint"
   - URL: `https://your-domain.vercel.app/api/webhooks/stripe`
   - Select events:
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
   - Copy "Signing secret": `whsec_...`

2. **Add to Environment Variables**:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

3. **Test Webhook**:
   - Use Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
   - Or use Stripe dashboard test mode

**Verification:**
- [ ] Webhook endpoint responds to test events
- [ ] Payment completion triggers referral rewards
- [ ] Check webhook logs in Stripe dashboard

---

## 🟠 HIGH PRIORITY - Required for Full Functionality

### 6. DoorDash Developer Account Setup (15 minutes)

**Required for**: Pizza reward delivery

**Steps:**

1. **Sign Up**:
   - Go to: https://developers.doordash.com
   - Create account (approval takes hours to days)
   - Create new application

2. **Get Credentials**:
   - Copy `DOORDASH_CLIENT_ID`
   - Copy `DOORDASH_CLIENT_SECRET`

3. **Add to Environment Variables**:
   ```bash
   DOORDASH_CLIENT_ID=your_client_id
   DOORDASH_CLIENT_SECRET=your_client_secret
   ```

4. **Test API Access**:
   - Use DoorDash sandbox (if available)
   - Or test with one real order to your address

**Verification:**
- [ ] DoorDash account approved
- [ ] Credentials added to env vars
- [ ] Edge function can authenticate
- [ ] Test order places successfully

---

### 7. Stripe Account Setup (20 minutes)

**Required for**: Payments, territory subscriptions, referral payouts

**Steps:**

1. **Create Account**:
   - Go to: https://stripe.com
   - Sign up (use test mode initially)
   - Complete business verification

2. **Get API Keys**:
   - Go to: Developers → API keys
   - Copy:
     - Publishable key: `pk_test_...`
     - Secret key: `sk_test_...` (keep secret!)

3. **Create Products/Prices**:
   - Create "First Priority Territory" product
   - Create monthly subscription price
   - Copy Price ID: `price_...`

4. **Set Up Webhook** (see #5 above)

5. **Add to Environment Variables**:
   ```bash
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_FIRST_PRIORITY_PRICE_ID=price_...
   ```

**Verification:**
- [ ] Test payment flow works
- [ ] Webhook receives events
- [ ] Subscription creation works

---

### 8. Upstash Redis Setup (10 minutes)

**Required for**: Rate limiting

**Steps:**

1. **Create Database**:
   - Go to: https://console.upstash.com
   - Click "Create Database"
   - Name: `fairtradeworker-rate-limit`
   - Type: Regional
   - Region: Choose closest

2. **Get Credentials**:
   - Copy REST URL: `https://...upstash.io`
   - Copy REST Token: `...`

3. **Add to Environment Variables**:
   ```bash
   VITE_UPSTASH_REDIS_REST_URL=https://...upstash.io
   VITE_UPSTASH_REDIS_REST_TOKEN=...
   UPSTASH_REDIS_REST_URL=https://...upstash.io
   UPSTASH_REDIS_REST_TOKEN=...
   ```

**Verification:**
- [ ] Rate limiting works on API endpoints
- [ ] Check Upstash dashboard for requests

---

### 9. Groq API Setup (5 minutes)

**Required for**: Autonomous engineering team

**Steps:**

1. **Sign Up**:
   - Go to: https://console.groq.com
   - Create account (free tier available)
   - Generate API key

2. **Add to Environment Variables**:
   ```bash
   GROQ_API_KEY=your_groq_api_key
   ```

3. **Add to GitHub Secrets** (for GitHub Actions):
   - Go to: GitHub → Settings → Secrets → Actions
   - Add: `GROQ_API_KEY`

**Verification:**
- [ ] API key works
- [ ] Autonomous team can call LLM

---

### 10. GitHub Secrets Configuration (10 minutes)

**Required for**: GitHub Actions workflows

**Add to GitHub** (Settings → Secrets → Actions):

```bash
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GROQ_API_KEY=your_groq_api_key
SLACK_WEBHOOK=https://hooks.slack.com/services/... (optional)
```

**Add to GitHub Variables** (Settings → Variables):

```bash
SITE_URL=https://fairtradeworker.com (optional)
```

**Verification:**
- [ ] All secrets added
- [ ] GitHub Actions workflow runs successfully
- [ ] Check workflow logs

---

### 11. Production Environment Setup (5 minutes)

**In GitHub** (Settings → Environments):

- [ ] Create "production" environment
- [ ] Enable "Required reviewers" (optional but recommended)
- [ ] This ensures deployment approval before changes go live

---

## 🟡 MEDIUM PRIORITY - Important Features

### 12. Trueway Routing API Setup (10 minutes)

**Required for**: Route optimization feature

**Steps:**

1. **Sign Up**:
   - Go to: https://trueway.com (or their API portal)
   - Create account
   - Get API key

2. **Add to Environment Variables**:
   ```bash
   VITE_TRUEWAY_API_KEY=your_trueway_api_key
   ```

**Verification:**
- [ ] Route optimization works
- [ ] Multi-stop routing calculates correctly

---

### 13. Sentry Setup (Optional - 10 minutes)

**Required for**: Error monitoring

**Steps:**

1. **Create Account**:
   - Go to: https://sentry.io
   - Create project (React/Vite)
   - Get DSN

2. **Add to Environment Variables**:
   ```bash
   VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
   ```

**Verification:**
- [ ] Errors appear in Sentry dashboard
- [ ] Source maps work correctly

---

### 14. Integrate Delivery Address Form in UI (30 minutes)

**Required for**: Users to add delivery addresses for pizza rewards

**Steps:**

1. **Add to User Settings/Profile Page**:
   - Import: `src/components/DeliveryAddressForm.tsx`
   - Add route: `/settings?tab=delivery-address`
   - Or add to existing profile form

2. **Update Referral System**:
   - Link "Add Delivery Address" button to address form
   - Show address status in referral dashboard

**Verification:**
- [ ] Users can add delivery address
- [ ] Address validation works
- [ ] Address saves to database
- [ ] Referral system shows address status

---

### 15. Test Referral Reward Flow End-to-End (30 minutes)

**Steps:**

1. **Create Test Users**:
   - User A (referrer)
   - User B (referee) - signs up with referral code

2. **Complete First Job**:
   - User B posts job
   - Contractor completes job
   - Payment processes

3. **Verify Rewards**:
   - Check cash reward processed ($100/$50)
   - Check DoorDash order placed
   - Check notification sent
   - Verify tracking link works

**Verification:**
- [ ] Cash reward appears in referrer account
- [ ] Pizza order placed successfully
- [ ] Notification received
- [ ] Tracking link works

---

## 🟢 LOW PRIORITY - Nice to Have

### 16. Complete Autonomous Engineering Team Python Script (2-3 hours)

**File**: `scripts/autonomous_engineering_team.py`

**Status**: Base structure exists, needs agent implementations

**Missing**:
- [ ] DevOpsAgent full implementation
- [ ] SecurityAgent full implementation
- [ ] SEOAgent full implementation
- [ ] DesignAgent full implementation
- [ ] QAAgent full implementation
- [ ] PerformanceAgent full implementation
- [ ] DocsAgent full implementation
- [ ] AnalyticsAgent full implementation
- [ ] TeamOrchestrator full implementation

**Note**: GitHub Actions workflow works with embedded Python, but full script adds more features.

---

### 17. Admin Review Interface (Optional - 2-4 hours)

**Build admin dashboard** at `/admin/review/{batch_id}`:

- [ ] Display pending tasks by priority
- [ ] Show proposed changes
- [ ] Allow approve/reject with comments
- [ ] Integration with GitHub Actions for deployment
- [ ] Show risk levels and guardrail checks

**Alternative**: Review directly in Supabase database for now.

---

### 18. Slack Notifications Setup (Optional - 10 minutes)

**Steps:**

1. **Create Slack Webhook**:
   - Go to: https://api.slack.com/apps
   - Create app → Incoming Webhooks
   - Get webhook URL

2. **Add to Environment Variables**:
   ```bash
   SLACK_WEBHOOK=https://hooks.slack.com/services/...
   ```

3. **Add to GitHub Secrets**:
   - For autonomous team notifications

**Verification:**
- [ ] Test notification sent
- [ ] Notifications appear in Slack

---

### 19. Email Service Setup (Optional - 15 minutes)

**Required for**: E-gift card fallback, notifications

**Options**:
- SendGrid (free tier: 100 emails/day)
- Resend (free tier: 3,000 emails/month)
- AWS SES (very cheap)

**Steps:**

1. **Choose Provider**:
   - Sign up for email service
   - Get API key

2. **Add to Environment Variables**:
   ```bash
   EMAIL_API_KEY=your_email_api_key
   EMAIL_FROM=noreply@fairtradeworker.com
   ```

3. **Implement Email Function**:
   - Update `sendGiftCard` function in edge function
   - Add email templates

**Verification:**
- [ ] Test email sends
- [ ] Gift card emails work

---

### 20. Monitoring & Analytics Setup (Optional - 30 minutes)

- [ ] Set up Sentry (see #13)
- [ ] Configure Google Analytics (if using)
- [ ] Set up uptime monitoring
- [ ] Create dashboards for key metrics

---

## 📊 Quick Reference: Migration Order

**Run these in Supabase SQL Editor in this exact order:**

1. `20250101000001_complete_schema.sql` - Base schema
2. `20250101000000_add_scaling_indexes.sql` - Indexes
3. `20250102000000_migrate_to_counties.sql` - Territory FIPS migration
4. **LOAD FULL 3,144 COUNTIES DATA** (see #2 above)
5. `20250103000000_autonomous_engineering_team.sql` - AI team tables
6. `20250103000001_dominos_referral_engine.sql` - Referral system
7. `20250103000002_add_delivery_address.sql` - Address support

---

## 🎯 Priority Summary

| Priority | Task | Time | Blocks |
|----------|------|------|--------|
| 🔴 Critical | Database Migrations | 30 min | Everything |
| 🔴 Critical | Territory FIPS Data | 45 min | Territory system |
| 🔴 Critical | Environment Variables | 20 min | Everything |
| 🔴 Critical | Edge Functions Deploy | 15 min | Pizza rewards |
| 🔴 Critical | Stripe Webhook | 10 min | Payments |
| 🟠 High | DoorDash Setup | 15 min | Pizza rewards |
| 🟠 High | Stripe Account | 20 min | Payments |
| 🟠 High | Upstash Redis | 10 min | Rate limiting |
| 🟠 High | Groq API | 5 min | AI team |
| 🟠 High | GitHub Secrets | 10 min | CI/CD |
| 🟡 Medium | Trueway API | 10 min | Routing |
| 🟡 Medium | Address Form UI | 30 min | Pizza rewards |
| 🟡 Medium | End-to-End Test | 30 min | Verification |
| 🟢 Low | Python Script Complete | 2-3 hrs | AI team features |
| 🟢 Low | Admin Interface | 2-4 hrs | Task review |
| 🟢 Low | Slack/Email | 25 min | Notifications |

---

## ✅ Final Verification Checklist

**Before going live, verify:**

- [ ] All 7 database migrations run successfully
- [ ] All 3,144 counties loaded in territories table
- [ ] All environment variables set (local + production)
- [ ] All edge functions deployed
- [ ] Stripe webhook configured and tested
- [ ] DoorDash API working (test order)
- [ ] Referral reward flow tested end-to-end
- [ ] Address validation working
- [ ] Payment flow works
- [ ] Territory claiming works
- [ ] GitHub Actions workflows run successfully

---

**Total Estimated Time**: 4-6 hours (critical items only)  
**Total Estimated Time**: 8-12 hours (including all features)

**Start with Critical Priority items - they block everything else!**

