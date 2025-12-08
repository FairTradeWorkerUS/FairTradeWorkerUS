// Unit Tests for Image Compression
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { compressImage, validateImageSize } from '@/lib/imageCompress';

// Mock canvas and Image
global.HTMLCanvasElement.prototype.toBlob = vi.fn((callback) => {
  const blob = new Blob(['compressed'], { type: 'image/jpeg' });
  callback(blob);
});

global.HTMLImageElement.prototype.addEventListener = vi.fn((event, handler) => {
  if (event === 'load') {
    setTimeout(() => handler(), 0);
  }
});

global.FileReader = class {
  onload: ((e: any) => void) | null = null;
  onerror: ((e: any) => void) | null = null;
  result: string = '';

  readAsDataURL() {
    setTimeout(() => {
      this.result = 'data:image/jpeg;base64,test';
      if (this.onload) {
        this.onload({ target: { result: this.result } });
      }
    }, 0);
  }
} as any;

describe('Image Compression', () => {
  it('should validate image size correctly', () => {
    const smallFile = new File(['small'], 'test.jpg', { type: 'image/jpeg' });
    Object.defineProperty(smallFile, 'size', { value: 1000000 }); // 1 MB

    const result = validateImageSize(smallFile);
    expect(result.valid).toBe(true);

    const largeFile = new File(['large'], 'test.jpg', { type: 'image/jpeg' });
    Object.defineProperty(largeFile, 'size', { value: 3 * 1024 * 1024 }); // 3 MB

    const result2 = validateImageSize(largeFile);
    expect(result2.valid).toBe(false);
    expect(result2.error).toContain('exceeds maximum');
  });

  it('should compress image and return result under 1.8MB', async () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    Object.defineProperty(file, 'size', { value: 5 * 1024 * 1024 }); // 5 MB original

    // Mock canvas dimensions
    const mockCanvas = {
      width: 1600,
      height: 1200,
      getContext: vi.fn(() => ({
        save: vi.fn(),
        drawImage: vi.fn(),
        restore: vi.fn(),
      })),
    };
    document.createElement = vi.fn(() => mockCanvas as any);

    const result = await compressImage(file);

    expect(result).toHaveProperty('blob');
    expect(result).toHaveProperty('compressedSize');
    expect(result.compressedSize).toBeLessThanOrEqual(1.8 * 1024 * 1024); // ≤1.8 MB
    expect(result.originalSize).toBe(5 * 1024 * 1024);
  });
});
