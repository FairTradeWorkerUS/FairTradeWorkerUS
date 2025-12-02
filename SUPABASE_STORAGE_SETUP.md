# Supabase Storage Setup Guide

## Quick Setup (5 minutes)

### 1. Create Storage Bucket

1. Go to your Supabase Dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **New bucket**
4. Configure:
   - **Name**: `job-media`
   - **Public bucket**: ✅ Yes (for public URLs)
   - **File size limit**: 50 MB
   - **Allowed MIME types**: 
     - `video/*`
     - `image/*`
5. Click **Create bucket**

### 2. Set Up Storage Policies

In Supabase SQL Editor, run:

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

### 3. Verify Setup

The file upload API (`/api/upload`) will now:
- ✅ Upload files to Supabase Storage
- ✅ Return public URLs
- ✅ Organize files by user ID and type
- ✅ Enforce file size limits
- ✅ Validate file types

### File Structure

Files are stored as:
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

### Testing

Test the upload endpoint:
```bash
curl -X POST https://your-api.com/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@test-video.mp4" \
  -F "type=video"
```

Expected response:
```json
{
  "url": "https://your-project.supabase.co/storage/v1/object/public/job-media/user123/video/1234567890-abc123.mp4",
  "fileName": "test-video.mp4",
  "size": 1234567,
  "type": "video/mp4",
  "path": "user123/video/1234567890-abc123.mp4"
}
```

---

**That's it!** Your file upload service is now fully functional with Supabase Storage. 🚀

