// Tests - Unit: File Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { FileUtils } from '@/lib/file/file-utils';

describe('File Utils', () => {
  it('should get file extension', () => {
    expect(FileUtils.getExtension('document.pdf')).toBe('pdf');
    expect(FileUtils.getExtension('image.jpeg')).toBe('jpeg');
    expect(FileUtils.getExtension('file')).toBe('');
  });

  it('should get basename', () => {
    expect(FileUtils.getBasename('document.pdf')).toBe('document');
    expect(FileUtils.getBasename('path/to/file.txt')).toBe('path/to/file');
  });

  it('should validate file type', () => {
    expect(FileUtils.isValidFileType('document.pdf', ['pdf', 'doc'])).toBe(true);
    expect(FileUtils.isValidFileType('image.png', ['pdf', 'doc'])).toBe(false);
  });

  it('should validate file size', () => {
    expect(FileUtils.isValidFileSize(1024, 2048)).toBe(true);
    expect(FileUtils.isValidFileSize(4096, 2048)).toBe(false);
  });

  it('should get MIME type', () => {
    expect(FileUtils.getMimeType('pdf')).toBe('application/pdf');
    expect(FileUtils.getMimeType('jpg')).toBe('image/jpeg');
    expect(FileUtils.getMimeType('unknown')).toBe('application/octet-stream');
  });

  it('should sanitize filename', () => {
    expect(FileUtils.sanitizeFilename('file name.txt')).toBe('file_name.txt');
    expect(FileUtils.sanitizeFilename('file@#$name.txt')).toBe('file_name.txt');
  });

  it('should generate unique filename', () => {
    const unique = FileUtils.generateUniqueFilename('document.pdf');
    expect(unique).toContain('document');
    expect(unique).toContain('.pdf');
    expect(unique).not.toBe('document.pdf');
  });
});
