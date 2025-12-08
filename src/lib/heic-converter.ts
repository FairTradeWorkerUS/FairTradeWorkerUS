// CRM-Forged C04: HEIC to JPEG conversion for iOS
// Prevents OCR hang by converting HEIC before upload

/**
 * Check if file is HEIC format
 */
export function isHEIC(file: File): boolean {
  const mimeType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();
  
  return (
    mimeType === 'image/heic' ||
    mimeType === 'image/heif' ||
    fileName.endsWith('.heic') ||
    fileName.endsWith('.heif')
  );
}

/**
 * Convert HEIC to JPEG using browser APIs or fallback
 * CRM-Forged C04: Prevents OCR hang on iOS devices
 */
export async function convertHEICToJPEG(file: File): Promise<File> {
  if (!isHEIC(file)) {
    return file; // Already JPEG/PNG
  }

  try {
    // Method 1: Use browser ImageDecoder API (Chrome 94+)
    if ('ImageDecoder' in window) {
      return await convertWithImageDecoder(file);
    }

    // Method 2: Use canvas (fallback for older browsers)
    return await convertWithCanvas(file);
  } catch (error) {
    console.error('[HEIC Converter] Conversion failed:', error);
    throw new Error('Failed to convert HEIC image. Please use JPEG or PNG format.');
  }
}

/**
 * Convert using ImageDecoder API (most efficient)
 */
async function convertWithImageDecoder(file: File): Promise<File> {
  const arrayBuffer = await file.arrayBuffer();
  const imageDecoder = new (window as any).ImageDecoder({
    data: arrayBuffer,
    type: 'image/heic',
  });

  const decoded = await imageDecoder.decode();
  const canvas = document.createElement('canvas');
  canvas.width = decoded.image.displayWidth;
  canvas.height = decoded.image.displayHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(decoded.image, 0, 0);

  // Convert to JPEG blob
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas toBlob failed'));
          return;
        }
        const jpegFile = new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
          type: 'image/jpeg',
          lastModified: file.lastModified,
        });
        resolve(jpegFile);
      },
      'image/jpeg',
      0.92 // Quality (0.92 = 92%)
    );
  });
}

/**
 * Convert using canvas (fallback)
 * Note: Canvas doesn't support HEIC natively, but we can try
 */
async function convertWithCanvas(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            reject(new Error('Canvas conversion failed'));
            return;
          }
          const jpegFile = new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
            type: 'image/jpeg',
            lastModified: file.lastModified,
          });
          resolve(jpegFile);
        },
        'image/jpeg',
        0.92
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('ImageDecoder and Canvas both failed. Please convert HEIC to JPEG manually.'));
    };

    img.src = url;
  });
}

/**
 * Validate image format - reject HEIC server-side
 */
export function validateImageFormat(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  
  const fileName = file.name.toLowerCase();
  const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
  const hasValidMimeType = validTypes.includes(file.type.toLowerCase());

  if (isHEIC(file)) {
    return {
      valid: false,
      error: 'HEIC format not supported. Please convert to JPEG or PNG.',
    };
  }

  if (!hasValidExtension && !hasValidMimeType) {
    return {
      valid: false,
      error: 'Invalid image format. Please use JPEG, PNG, or WebP.',
    };
  }

  return { valid: true };
}
