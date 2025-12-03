# Supabase Integration Guide

Complete guide for setting up and integrating Supabase with FairTradeWorker.

---

## 📋 Table of Contents

1. [Quick Setup](#quick-setup)
2. [Project Configuration](#project-configuration)
3. [Database Setup](#database-setup)
4. [Authentication Setup](#authentication-setup)
5. [Storage Setup](#storage-setup)
6. [KV Proxy Setup](#kv-proxy-setup)
7. [Environment Variables](#environment-variables)
8. [Deployment Configuration](#deployment-configuration)
9. [Troubleshooting](#troubleshooting)

---

## Quick Setup

### Step 1: Create Supabase Account & Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Sign up (free tier is fine, no credit card required)
3. Click **"New Project"**
4. Fill in project details:
   - **Name**: `fairtradeworker` (or your preferred name)
   - **Database Password**: Create a strong password (SAVE THIS!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free tier
5. Wait 2-3 minutes for project initialization

### Step 2: Get Your Credentials

1. In project dashboard, click **Settings** → **API**
2. Copy **Project URL** (e.g., `https://xxxxx.supabase.co`)
3. Copy **anon public** key (starts with `eyJ...`)
4. Save both values for environment variables

---

## Project Configuration

### Required Environment Variables

Add these to your `.env` file:

```bash
# Supabase Configuration (Required)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# JWT Configuration (Required)
JWT_SECRET=your-jwt-secret-key

# KV Proxy (Optional - enables Supabase KV)
VITE_USE_KV_PROXY=true
```

**Generate JWT Secret:**
```bash
openssl rand -base64 32
```

---

## Database Setup

### Run Migrations

1. Open Supabase SQL Editor in your dashboard
2. Navigate to `supabase/migrations/` in this project
3. Run migrations in order:
   - `20250101000001_complete_schema.sql` (main schema)
   - Additional migrations as needed

### Manual Table Creation (if needed)

If you need to create tables manually, see the migration files in `supabase/migrations/`.

---

## Authentication Setup

Supabase Auth is automatically configured. The app uses:

- **Email/Password** authentication
- **JWT tokens** for session management
- **Row Level Security (RLS)** for data protection

### Enable Email Auth

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Enable **Email** provider
3. Configure email templates (optional)

### RLS Policies

RLS is enabled by default. Policies are defined in migration files. Key tables:
- `users` - User profiles
- `jobs` - Job postings
- `bids` - Contractor bids
- `territories` - Territory data

---

## Storage Setup

### Create Storage Bucket

1. Go to **Storage** in Supabase dashboard
2. Click **New bucket**
3. Configure:
   - **Name**: `job-media`
   - **Public bucket**: ✅ Yes
   - **File size limit**: 50 MB
   - **Allowed MIME types**: `video/*`, `image/*`
4. Click **Create bucket**

### Set Up Storage Policies

Run this SQL in Supabase SQL Editor:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Users can upload their own files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'job-media' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'job-media');

-- Allow users to update their own files
CREATE POLICY "Users can update their own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'job-media' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'job-media' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

### File Structure

Files are organized as:
```
job-media/
  {userId}/
    video/
      {timestamp}-{random}.mp4
    image/
      {timestamp}-{random}.jpg
    thumbnail/
      {timestamp}-{random}.jpg
```

---

## KV Proxy Setup

The KV proxy allows using Supabase tables as a key-value store, compatible with Spark KV API.

### Create KV Tables

Run this SQL in Supabase SQL Editor:

```sql
-- Table for 'users' namespace
CREATE TABLE IF NOT EXISTS kv_users (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for 'jobs' namespace
CREATE TABLE IF NOT EXISTS kv_jobs (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for 'default' namespace (fallback)
CREATE TABLE IF NOT EXISTS kv_default (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for 'territories' namespace
CREATE TABLE IF NOT EXISTS kv_territories (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for 'notifications' namespace
CREATE TABLE IF NOT EXISTS kv_notifications (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for 'earnings' namespace
CREATE TABLE IF NOT EXISTS kv_earnings (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for 'first-300' namespace
CREATE TABLE IF NOT EXISTS kv_first_300 (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_kv_users_updated ON kv_users(updated_at);
CREATE INDEX IF NOT EXISTS idx_kv_jobs_updated ON kv_jobs(updated_at);
CREATE INDEX IF NOT EXISTS idx_kv_default_updated ON kv_default(updated_at);
CREATE INDEX IF NOT EXISTS idx_kv_territories_updated ON kv_territories(updated_at);
CREATE INDEX IF NOT EXISTS idx_kv_notifications_updated ON kv_notifications(updated_at);
CREATE INDEX IF NOT EXISTS idx_kv_earnings_updated ON kv_earnings(updated_at);
CREATE INDEX IF NOT EXISTS idx_kv_first_300_updated ON kv_first_300(updated_at);

-- Enable Row Level Security (RLS)
ALTER TABLE kv_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE kv_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE kv_default ENABLE ROW LEVEL SECURITY;
ALTER TABLE kv_territories ENABLE ROW LEVEL SECURITY;
ALTER TABLE kv_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE kv_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE kv_first_300 ENABLE ROW LEVEL SECURITY;

-- Allow all operations (adjust for your security needs)
CREATE POLICY "Allow all operations on kv_users" ON kv_users
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on kv_jobs" ON kv_jobs
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on kv_default" ON kv_default
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on kv_territories" ON kv_territories
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on kv_notifications" ON kv_notifications
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on kv_earnings" ON kv_earnings
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on kv_first_300" ON kv_first_300
  FOR ALL USING (true) WITH CHECK (true);
```

### Enable KV Proxy

Add to `.env`:
```bash
VITE_USE_KV_PROXY=true
```

The KV proxy API is available at `/api/spark/kv/{key}` and automatically routes to the correct table based on namespace.

---

## Environment Variables

### Local Development

Create `.env` file in project root:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# JWT Configuration
JWT_SECRET=your-jwt-secret-key

# KV Proxy (Optional)
VITE_USE_KV_PROXY=true
```

### Production (Vercel)

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Select your project
3. Go to **Settings** → **Environment Variables**
4. Add all variables from `.env`:
   - `VITE_SUPABASE_URL` (Production, Preview, Development)
   - `VITE_SUPABASE_ANON_KEY` (Production, Preview, Development)
   - `JWT_SECRET` (Production, Preview, Development)
   - `VITE_USE_KV_PROXY` = `true` (Production, Preview, Development)

---

## Deployment Configuration

### Vercel

The project includes `vercel.json` with proper configuration. After setting environment variables, deploy:

```bash
vercel --prod
```

### Netlify

Update `netlify.toml` with environment variables in Netlify dashboard.

---

## Troubleshooting

### "Table does not exist" error
- Verify migrations ran successfully
- Check Table Editor in Supabase dashboard
- Re-run migration SQL if needed

### "KV unavailable" or 500 errors
- Check `.env` file has correct Supabase credentials
- Verify you're using the **anon public** key (not service_role)
- Restart dev server after changing `.env`
- Check browser console for detailed errors
- Verify Supabase project is active (not paused)

### "CORS error" or "405 Method Not Allowed"
- Check `vercel.json` has proper rewrites
- Verify API route exists at `api/spark/kv/[...key].ts`
- Check Vercel deployment logs

### Authentication issues
- Verify email provider is enabled in Supabase
- Check RLS policies allow operations
- Verify JWT_SECRET matches between environments

### Storage upload failures
- Verify storage bucket exists and is public
- Check storage policies allow uploads
- Verify file size is under 50 MB limit
- Check MIME type is allowed

### Data not persisting
- Check Supabase Table Editor to see if data is being written
- Verify RLS policies allow operations
- Check browser console for errors
- Verify KV proxy is enabled if using KV features

---

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Supabase SQL Editor](https://supabase.com/dashboard/project/YOUR_PROJECT/sql)
- [Vercel Dashboard](https://vercel.com/dashboard)

---

## Support

For issues specific to Supabase integration:
1. Check this guide first
2. Review [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
3. Check Supabase dashboard logs
4. Review browser console errors

---

**Estimated Setup Time**: 15-20 minutes

**Status**: ✅ Production Ready

