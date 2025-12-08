// CRM-Forged C06: Chunked upload for large documents (>25MB)
// Uses TUS protocol for resumable uploads

import { NextRequest, NextResponse } from 'next/server';
import { withRequestId, getRequestId } from '@/middleware/requestId';
import { supabaseAdmin } from '@/api/lib/db';
import crypto from 'crypto';

const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB chunks
const MAX_FILE_SIZE = 200 * 1024 * 1024; // 200 MB max
const STORAGE_BUCKET = 'compliance-docs';

interface ChunkMetadata {
  uploadId: string;
  totalChunks: number;
  chunkIndex: number;
  totalSize: number;
  fileName: string;
  mimeType: string;
  hash: string; // SHA-256 of complete file
}

async function handleChunkedUpload(request: NextRequest, requestId: string): Promise<Response> {
  try {
    const method = request.method;

    // OPTIONS: Create upload session
    if (method === 'OPTIONS') {
      const body = await request.json();
      const { fileName, totalSize, mimeType, hash } = body;

      if (!fileName || !totalSize || totalSize > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: 'Invalid file size or missing parameters' },
          { status: 400 }
        );
      }

      const uploadId = crypto.randomUUID();
      const totalChunks = Math.ceil(totalSize / CHUNK_SIZE);

      // Store upload metadata in KV/DB
      const metadata: ChunkMetadata = {
        uploadId,
        totalChunks,
        chunkIndex: 0,
        totalSize,
        fileName,
        mimeType: mimeType || 'application/pdf',
        hash,
      };

      // Store in Supabase (or KV for faster access)
      await supabaseAdmin!.from('upload_sessions').insert({
        id: uploadId,
        file_name: fileName,
        total_size: totalSize,
        total_chunks: totalChunks,
        mime_type: mimeType,
        file_hash: hash,
        status: 'uploading',
        created_at: new Date().toISOString(),
      });

      return NextResponse.json({
        uploadId,
        chunkSize: CHUNK_SIZE,
        totalChunks,
      }, {
        status: 201,
        headers: {
          'Tus-Resumable': '1.0.0',
          'Upload-Offset': '0',
        },
      });
    }

    // PATCH: Upload chunk
    if (method === 'PATCH') {
      const uploadId = request.headers.get('Upload-Id') || request.headers.get('X-Upload-Id');
      const chunkIndex = parseInt(request.headers.get('Chunk-Index') || '0', 10);
      const offset = parseInt(request.headers.get('Upload-Offset') || '0', 10);

      if (!uploadId) {
        return NextResponse.json(
          { error: 'Upload-Id header required' },
          { status: 400 }
        );
      }

      // Get upload session
      const { data: session, error: sessionError } = await supabaseAdmin!
        .from('upload_sessions')
        .select('*')
        .eq('id', uploadId)
        .single();

      if (sessionError || !session) {
        return NextResponse.json(
          { error: 'Upload session not found' },
          { status: 404 }
        );
      }

      // Read chunk data
      const arrayBuffer = await request.arrayBuffer();
      const chunkData = Buffer.from(arrayBuffer);

      // Store chunk in storage (Supabase Storage or temporary DB)
      const chunkKey = `${uploadId}/chunk-${chunkIndex}`;
      
      // Upload chunk to Supabase Storage
      const { error: uploadError } = await supabaseAdmin!.storage
        .from(STORAGE_BUCKET)
        .upload(chunkKey, chunkData, {
          contentType: 'application/octet-stream',
          upsert: true,
        });

      if (uploadError) {
        console.error(`[${requestId}] Chunk upload failed:`, uploadError);
        return NextResponse.json(
          { error: 'Chunk upload failed' },
          { status: 500 }
        );
      }

      // Update session progress
      const uploadedChunks = (session.uploaded_chunks || 0) + 1;
      await supabaseAdmin!.from('upload_sessions').update({
        uploaded_chunks: uploadedChunks,
        last_chunk_index: chunkIndex,
        last_updated: new Date().toISOString(),
      }).eq('id', uploadId);

      // Check if all chunks uploaded
      if (uploadedChunks >= session.total_chunks) {
        // Assemble file from chunks
        await assembleFileFromChunks(uploadId, session, requestId);
      }

      return NextResponse.json({
        success: true,
        chunkIndex,
        uploadedChunks,
        totalChunks: session.total_chunks,
      }, {
        status: 204,
        headers: {
          'Upload-Offset': String(offset + chunkData.length),
        },
      });
    }

    return NextResponse.json(
      { error: 'Method not allowed' },
      { status: 405 }
    );
  } catch (error: any) {
    console.error(`[${requestId}] Chunked upload error:`, error);
    return NextResponse.json(
      { error: error.message || 'Upload failed' },
      { status: 500 }
    );
  }
}

/**
 * Assemble complete file from uploaded chunks
 */
async function assembleFileFromChunks(
  uploadId: string,
  session: any,
  requestId: string
): Promise<void> {
  try {
    const chunks: Buffer[] = [];

    // Download all chunks
    for (let i = 0; i < session.total_chunks; i++) {
      const chunkKey = `${uploadId}/chunk-${i}`;
      const { data, error } = await supabaseAdmin!.storage
        .from(STORAGE_BUCKET)
        .download(chunkKey);

      if (error) {
        throw new Error(`Failed to download chunk ${i}: ${error.message}`);
      }

      const arrayBuffer = await data.arrayBuffer();
      chunks.push(Buffer.from(arrayBuffer));
    }

    // Concatenate chunks
    const completeFile = Buffer.concat(chunks);

    // Verify file size
    if (completeFile.length !== session.total_size) {
      throw new Error(`File size mismatch: expected ${session.total_size}, got ${completeFile.length}`);
    }

    // Verify hash if provided
    if (session.file_hash) {
      const hash = crypto.createHash('sha256').update(completeFile).digest('hex');
      if (hash !== session.file_hash) {
        throw new Error('File hash mismatch - upload corrupted');
      }
    }

    // Save complete file
    const finalKey = `compliance/${session.file_name}`;
    const { error: finalError } = await supabaseAdmin!.storage
      .from(STORAGE_BUCKET)
      .upload(finalKey, completeFile, {
        contentType: session.mime_type,
        upsert: true,
      });

    if (finalError) {
      throw new Error(`Failed to save final file: ${finalError.message}`);
    }

    // Clean up chunks
    for (let i = 0; i < session.total_chunks; i++) {
      const chunkKey = `${uploadId}/chunk-${i}`;
      await supabaseAdmin!.storage.from(STORAGE_BUCKET).remove([chunkKey]);
    }

    // Update session status
    await supabaseAdmin!.from('upload_sessions').update({
      status: 'completed',
      final_path: finalKey,
      completed_at: new Date().toISOString(),
    }).eq('id', uploadId);

    console.log(`[${requestId}] File assembly complete: ${finalKey}`);
  } catch (error: any) {
    // Mark session as failed
    await supabaseAdmin!.from('upload_sessions').update({
      status: 'failed',
      error: error.message,
    }).eq('id', uploadId);

    throw error;
  }
}

export const OPTIONS = withRequestId(handleChunkedUpload);
export const PATCH = withRequestId(handleChunkedUpload);
