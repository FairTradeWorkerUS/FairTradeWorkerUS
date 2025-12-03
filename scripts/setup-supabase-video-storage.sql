-- Supabase Storage Setup for Video Uploads
-- Run this in your Supabase SQL Editor

-- 1. Create the storage bucket for job videos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'job-videos',
  'job-videos',
  true, -- Public bucket (or set to false and use RLS policies)
  209715200, -- 200MB file size limit (in bytes)
  ARRAY['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'] -- MP4, MOV, AVI, WebM
)
ON CONFLICT (id) DO UPDATE
SET 
  file_size_limit = 209715200,
  allowed_mime_types = ARRAY['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];

-- 2. Create RLS policies for public read access
-- Allow anyone to read videos (public bucket)
CREATE POLICY IF NOT EXISTS "Public can read videos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'job-videos');

-- 3. Create RLS policies for authenticated uploads
-- Allow authenticated users to upload videos
CREATE POLICY IF NOT EXISTS "Authenticated users can upload videos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'job-videos');

-- Allow authenticated users to update their own videos
CREATE POLICY IF NOT EXISTS "Users can update their own videos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'job-videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow authenticated users to delete their own videos
CREATE POLICY IF NOT EXISTS "Users can delete their own videos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'job-videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 4. Optional: Create a folder structure for organization
-- Videos will be stored at the root, but you can organize by date/user if needed
-- Example: job-videos/2025/01/video-filename.mp4

-- 5. Verify the bucket was created
SELECT * FROM storage.buckets WHERE id = 'job-videos';

