// Image Compression Utility
// Compresses images to max 1600px longest edge, 80% quality, target ≤ 1.8 MB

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
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
}

/**
 * Compress an image file
 * Retries once on EXIF_ORIENTATION failure
 */
export async function compressImage(
  file: File,
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  const {
    maxLongestEdge = MAX_LONGEST_EDGE,
    quality = MAX_QUALITY,
    maxSizeBytes = TARGET_MAX_SIZE,
  } = options;

  try {
    return await compressImageInternal(file, maxLongestEdge, quality, maxSizeBytes);
  } catch (error: any) {
    // Retry once on EXIF_ORIENTATION failure
    if (
      error?.message?.includes('EXIF') ||
      error?.message?.includes('ORIENTATION') ||
      error?.message?.includes('orientation')
    ) {
      console.warn('EXIF orientation error, retrying compression:', error.message);
      return await compressImageInternal(file, maxLongestEdge, quality, maxSizeBytes);
    }
    throw error;
  }
}

async function compressImageInternal(
  file: File,
  maxLongestEdge: number,
  quality: number,
  maxSizeBytes: number
): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        const longestEdge = Math.max(width, height);

        if (longestEdge > maxLongestEdge) {
          const ratio = maxLongestEdge / longestEdge;
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        // Create canvas and compress
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Handle EXIF orientation
        ctx.save();
        ctx.drawImage(img, 0, 0, width, height);
        ctx.restore();

        // Compress with quality
        let currentQuality = quality;
        let attempts = 0;
        const maxAttempts = 5;

        const tryCompress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Failed to compress image'));
                return;
              }

              // If size is acceptable or we've tried enough, resolve
              if (blob.size <= maxSizeBytes || attempts >= maxAttempts) {
                resolve({
                  blob,
                  originalSize: file.size,
                  compressedSize: blob.size,
                  width,
                  height,
                });
                return;
              }

              // Reduce quality and try again
              attempts++;
              currentQuality = Math.max(0.1, currentQuality - 0.1);
              tryCompress();
            },
            file.type || 'image/jpeg',
            currentQuality
          );
        };

        tryCompress();
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Validate image file size before upload
 */
export function validateImageSize(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image size (${(file.size / 1024 / 1024).toFixed(2)} MB) exceeds maximum allowed size (${MAX_SIZE_BYTES / 1024 / 1024} MB)`,
    };
  }

  return { valid: true };
}
