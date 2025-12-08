// Enterprise CRM - File Utils
// v2.2.0-400K-CRUISE-CONTROL
// File manipulation utilities

/**
 * File Utils
 * Utility functions for file operations
 */
export class FileUtils {
  /**
   * Get file extension
   */
  static getExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  /**
   * Get file name without extension
   */
  static getBasename(filename: string): string {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.slice(0, lastDot) : filename;
  }

  /**
   * Validate file type
   */
  static isValidFileType(filename: string, allowedTypes: string[]): boolean {
    const extension = this.getExtension(filename);
    return allowedTypes.includes(extension);
  }

  /**
   * Validate file size (bytes)
   */
  static isValidFileSize(size: number, maxSize: number): boolean {
    return size <= maxSize;
  }

  /**
   * Get MIME type from extension
   */
  static getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      txt: 'text/plain',
      csv: 'text/csv',
      json: 'application/json',
      xml: 'application/xml',
      zip: 'application/zip',
    };
    return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
  }

  /**
   * Sanitize filename
   */
  static sanitizeFilename(filename: string): string {
    return filename
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_{2,}/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  /**
   * Generate unique filename
   */
  static generateUniqueFilename(originalFilename: string): string {
    const basename = this.getBasename(originalFilename);
    const extension = this.getExtension(originalFilename);
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${basename}_${timestamp}_${random}.${extension}`;
  }
}
