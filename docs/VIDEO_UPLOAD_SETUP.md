# Video Upload Setup Guide

## Overview

The video upload feature allows users to upload job videos (15 seconds - 3 minutes, max 200MB) to Supabase Storage. Videos are validated for duration and size before upload, and thumbnails are automatically generated.

## Prerequisites

1. Supabase project with Storage enabled
2. Environment variables configured (see below)

## Setup Steps

### 1. Create Supabase Storage Bucket

1. Go to your Supabase Dashboard
2. Navigate to **Storage** → **Buckets**
3. Click **New Bucket**
4. Name: `job-videos`
5. Make it **Public** (or configure RLS policies)
6. Click **Create**

### 2. Configure Storage Policies (RLS)

If using Row Level Security, create policies:

```sql
-- Allow authenticated users to upload videos
CREATE POLICY "Users can upload videos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'job-videos');

-- Allow public read access to videos
CREATE POLICY "Public can read videos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'job-videos');
```

### 3. Environment Variables

Ensure these are set in your `.env` file:

```bash
# Required for video upload
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: AI Analysis (FREE)
VITE_GROQ_API_KEY=your_groq_api_key  # Get free key: https://console.groq.com
VITE_HUGGINGFACE_TOKEN=your_hf_token  # Get free token: https://huggingface.co/settings/tokens
```

**Getting FREE API Keys:**

1. **Groq API** (for Whisper transcription):
   - Go to https://console.groq.com
   - Sign up (free tier available)
   - Create API key
   - Copy to `VITE_GROQ_API_KEY`

2. **Hugging Face** (for MiniCPM-V-2 vision):
   - Go to https://huggingface.co/settings/tokens
   - Create new token (read access)
   - Copy to `VITE_HUGGINGFACE_TOKEN`

### 4. Component Usage

The `VideoUploaderSupabase` component is already integrated into `UnifiedJobPost`. It:

- Validates video duration (15 seconds - 3 minutes)
- Validates file size (max 200MB)
- Extracts and uploads thumbnail automatically
- Uploads video to Supabase Storage
- **Optional AI Analysis** (if enabled):
  - Audio transcription with Groq Whisper (FREE)
  - Frame analysis with MiniCPM-V-2 (FREE)
  - Smart duplicate frame detection (saves 50-70% API calls)
- Returns public URL and AI analysis for use in job creation

**Enable AI Analysis:**

```tsx
<VideoUploaderSupabase
  enableAIAnalysis={true}  // Enable AI analysis
  category="plumbing"
  onComplete={(videoUrl, thumbnailUrl, aiAnalysis) => {
    // aiAnalysis contains: transcription, frameAnalyses, summary
  }}
/>
```

### 5. Optional: Edge Function for Processing

If you want to add video processing (e.g., AI analysis), create a Supabase Edge Function:

```typescript
// supabase/functions/process-video/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { videoPath, category } = await req.json()
  
  // Process video here
  // e.g., extract frames, run AI analysis, etc.
  
  return new Response(
    JSON.stringify({ success: true, scopeId: 'generated-scope-id' }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

Then uncomment the Edge Function call in `VideoUploaderSupabase.tsx`.

## Features

✅ **Duration Validation**: Videos must be 15 seconds - 3 minutes (180 seconds)  
✅ **Size Validation**: Videos must be under 200MB  
✅ **Automatic Thumbnail**: Extracts middle frame as thumbnail  
✅ **Drag & Drop**: User-friendly upload interface  
✅ **Progress Tracking**: Shows upload progress  
✅ **Error Handling**: Clear error messages for validation failures  

## File Structure

- `src/components/VideoUploaderSupabase.tsx` - Main upload component
- `src/components/UnifiedJobPost.tsx` - Integrated into job posting flow

## Testing

1. Navigate to job posting page
2. Select "Video" tab
3. Upload a video (15 seconds - 3 minutes, <200MB)
4. Verify upload to Supabase Storage
5. Check that thumbnail is generated
6. Verify video URL is included in job creation

## Quick Setup Script

For automated setup, use the provided SQL script:

```bash
# Option 1: Copy SQL script to Supabase Dashboard
# Open scripts/setup-supabase-video-storage.sql and run in SQL Editor

# Option 2: Use Supabase CLI (if installed)
bash scripts/setup-supabase-video-storage.sh
```

The script will:
- Create `job-videos` bucket with 200MB file size limit
- Set up RLS policies for public read and authenticated upload
- Configure allowed MIME types (MP4, MOV, AVI, WebM)

