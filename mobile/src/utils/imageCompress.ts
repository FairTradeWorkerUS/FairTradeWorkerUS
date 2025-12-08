// Mobile Image Compression Utility
// Compresses images to max 1600px longest edge, 80% quality, target ≤ 1.8 MB
// Patch v2.0.1 - Mobile parity

// Mobile Image Compression - uses React Native ImageManipulator
// Note: Import paths may vary based on your Expo/React Native setup

// @ts-ignore - expo-image-manipulator
import * as ImageManipulator from 'expo-image-manipulator';
// @ts-ignore - expo-crypto
import * as Crypto from 'expo-crypto';

const MAX_LONGEST_EDGE = 1600;
const MAX_QUALITY = 0.8;
const TARGET_MAX_SIZE = 1.8 * 1024 * 1024; // 1.8 MB in bytes
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB hard limit

export interface CompressionOptions {
  maxLongestEdge?: number;
  quality?: number;
  maxSizeBytes?: number;
}

export interface CompressionResult {
  uri: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  hash: string; // SHA-256 hash
}

/**
 * Compress an image file (mobile)
 * Retries once on EXIF_ORIENTATION failure
 */
export async function compressImage(
  uri: string,
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  const {
    maxLongestEdge = MAX_LONGEST_EDGE,
    quality = MAX_QUALITY,
    maxSizeBytes = TARGET_MAX_SIZE,
  } = options;

  try {
    return await compressImageInternal(uri, maxLongestEdge, quality, maxSizeBytes);
  } catch (error: any) {
    // Retry once on EXIF_ORIENTATION failure
    if (
      error?.message?.includes('EXIF') ||
      error?.message?.includes('ORIENTATION') ||
      error?.message?.includes('orientation')
    ) {
      console.warn('EXIF orientation error, retrying compression:', error.message);
      return await compressImageInternal(uri, maxLongestEdge, quality, maxSizeBytes);
    }
    throw error;
  }
}

async function compressImageInternal(
  uri: string,
  maxLongestEdge: number,
  quality: number,
  maxSizeBytes: number
): Promise<CompressionResult> {
  // Get image info
  const imageInfo = await ImageManipulator.manipulateAsync(
    uri,
    [],
    { format: ImageManipulator.SaveFormat.JPEG }
  );

  // Calculate new dimensions
  let { width, height } = imageInfo;
  const longestEdge = Math.max(width, height);

  let actions: ImageManipulator.Action[] = [];

  if (longestEdge > maxLongestEdge) {
    const ratio = maxLongestEdge / longestEdge;
    const newWidth = Math.round(width * ratio);
    const newHeight = Math.round(height * ratio);
    actions.push({ resize: { width: newWidth, height: newHeight } });
    width = newWidth;
    height = newHeight;
  }

  // Compress with quality
  let currentQuality = quality;
  let attempts = 0;
  const maxAttempts = 5;
  let result: ImageManipulator.ImageResult;

  while (attempts < maxAttempts) {
    const compressAction: ImageManipulator.Action = {
      compress: currentQuality,
    };

    result = await ImageManipulator.manipulateAsync(
      uri,
      actions.length > 0 ? [...actions, compressAction] : [compressAction],
      { format: ImageManipulator.SaveFormat.JPEG }
    );

    // Get file size (need to fetch the file)
    const response = await fetch(result.uri);
    const blob = await response.blob();
    const fileSize = blob.size;

    if (fileSize <= maxSizeBytes || attempts >= maxAttempts - 1) {
      // Compute SHA-256 hash
      const arrayBuffer = await blob.arrayBuffer();
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        new Uint8Array(arrayBuffer).reduce((acc, byte) => acc + String.fromCharCode(byte), '')
      );

      // Get original size (approximate)
      const originalResponse = await fetch(uri);
      const originalBlob = await originalResponse.blob();
      const originalSize = originalBlob.size;

      return {
        uri: result.uri,
        originalSize,
        compressedSize: fileSize,
        width,
        height,
        hash,
      };
    }

    // Reduce quality and try again
    attempts++;
    currentQuality = Math.max(0.1, currentQuality - 0.1);
  }

  // Should not reach here, but return result if it does
  const response = await fetch(result!.uri);
  const blob = await response.blob();
  const arrayBuffer = await blob.arrayBuffer();
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    new Uint8Array(arrayBuffer).reduce((acc, byte) => acc + String.fromCharCode(byte), '')
  );

  return {
    uri: result!.uri,
    originalSize: 0, // Unknown
    compressedSize: blob.size,
    width,
    height,
    hash,
  };
}

/**
 * Validate image file size before upload (mobile)
 */
export function validateImageSize(size: number): { valid: boolean; error?: string } {
  if (size > MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image size (${(size / 1024 / 1024).toFixed(2)} MB) exceeds maximum allowed size (${MAX_SIZE_BYTES / 1024 / 1024} MB)`,
    };
  }

  return { valid: true };
}
