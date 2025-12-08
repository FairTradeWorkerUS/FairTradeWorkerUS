// File Upload API
// POST /api/upload - Upload files (videos, images) to storage
// Patch v2.0.1: Added photo integrity checks, size validation, and hash verification

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';
import { supabaseAdmin } from '@/api/lib/db';
import { withRequestId, getRequestId } from '@/middleware/requestId';
import crypto from 'crypto';

const STORAGE_BUCKET = 'job-media'; // Supabase Storage bucket name
const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB hard limit (2,097,152 bytes)
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB for videos

async function handleUpload(request: NextRequest, requestId: string): Promise<Response> {
  // Authentication required
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Rate limiting
  const ip = getClientIP(request);
  const rateLimit = await publicApiLimiter.limit(ip);
  if (!rateLimit.success) {
    return createRateLimitResponse(Math.ceil((rateLimit.reset - Date.now()) / 1000));
  }

  let uploadedFilePath: string | null = null;

  try {
    // Verify Content-Length before buffering
    const contentLength = request.headers.get('content-length');
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      if (size > MAX_PHOTO_SIZE) {
        console.error(`[${requestId}] Photo upload exceeds max size: ${size} bytes`);
        return NextResponse.json(
          { error: `File too large. Max size: ${MAX_PHOTO_SIZE / 1024 / 1024}MB` },
          { status: 400 }
        );
      }
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string; // 'video' | 'image' | 'thumbnail'
    const expectedHash = request.headers.get('X-Content-Hash'); // SHA-256 hash from client

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // CRM-Forged C04: Reject HEIC files (server-side check)
    if (file.type === 'image/heic' || file.type === 'image/heif' ||
        file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
      return NextResponse.json(
        { error: 'HEIC format not supported. Please convert to JPEG/PNG.' },
        { status: 415 } // Unsupported Media Type
      );
    }

    // Validate file type
    const allowedTypes = {
      video: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
      image: ['image/jpeg', 'image/png', 'image/webp'],
      thumbnail: ['image/jpeg', 'image/png'],
    };

    const allowed = allowedTypes[type as keyof typeof allowedTypes];
    if (!allowed || !allowed.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid file type for ${type}. Allowed: ${allowed.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate file size (2MB for photos, 50MB for videos)
    const maxSize = type === 'video' ? MAX_VIDEO_SIZE : MAX_PHOTO_SIZE;
    if (file.size > maxSize) {
      console.error(`[${requestId}] Photo upload exceeds max size: ${file.size} bytes (max: ${maxSize})`);
      return NextResponse.json(
        { error: `File too large. Max size: ${maxSize / 1024 / 1024}MB` },
        { status: 400 }
      );
    }

    // Verify SHA-256 hash if provided
    if (expectedHash && (type === 'image' || type === 'thumbnail')) {
      const arrayBuffer = await file.arrayBuffer();
      const hash = crypto
        .createHash('sha256')
        .update(Buffer.from(arrayBuffer))
        .digest('hex');

      if (hash !== expectedHash) {
        console.error(`[${requestId}] Photo upload hash mismatch. Expected: ${expectedHash}, Got: ${hash}`);
        return NextResponse.json(
          { error: 'File integrity check failed. Hash mismatch.' },
          { status: 400 }
        );
      }
    }

    // Check if Supabase is configured
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: 'Storage service not configured. Please set SUPABASE_SERVICE_ROLE_KEY.' },
        { status: 500 }
      );
    }

    // Generate unique file path
    const fileId = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const extension = file.name.split('.').pop() || 'bin';
    const filePath = `${user.id}/${type}/${fileId}.${extension}`;
    uploadedFilePath = filePath;

    // Convert File to ArrayBuffer for Supabase
    // Only read arrayBuffer once if hash was already verified
    let arrayBuffer: ArrayBuffer;
    if (expectedHash && (type === 'image' || type === 'thumbnail')) {
      // Hash was already computed above, reuse
      arrayBuffer = await file.arrayBuffer();
    } else {
      arrayBuffer = await file.arrayBuffer();
    }
    const uint8Array = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseAdmin!.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, uint8Array, {
        contentType: file.type,
        upsert: false, // Don't overwrite existing files
      });

    if (uploadError) {
      console.error(`[${requestId}] Supabase storage upload error:`, uploadError);
      // Delete partial upload on error
      if (uploadedFilePath) {
        await supabaseAdmin!.storage
          .from(STORAGE_BUCKET)
          .remove([uploadedFilePath])
          .catch(() => {
            // Ignore cleanup errors
          });
      }
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: urlData } = supabaseAdmin!.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    if (!urlData?.publicUrl) {
      // Delete uploaded file if we can't get URL
      await supabaseAdmin!.storage
        .from(STORAGE_BUCKET)
        .remove([filePath])
        .catch(() => {
          // Ignore cleanup errors
        });
      return NextResponse.json(
        { error: 'Failed to get public URL' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        url: urlData.publicUrl,
        fileName: file.name,
        size: file.size,
        type: file.type,
        path: filePath,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error(`[${requestId}] File upload error:`, error);
    
    // Delete partial upload on any error
    if (uploadedFilePath && supabaseAdmin) {
      await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .remove([uploadedFilePath])
        .catch(() => {
          // Ignore cleanup errors
        });
    }
    
    return NextResponse.json(
      { error: error.message || 'Failed to upload file' },
      { status: 500 }
    );
  }
}

export const POST = withRequestId(handleUpload);

export const POST = withRequestId(handleUpload);

