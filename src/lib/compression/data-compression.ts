// Enterprise CRM - Data Compression
// v2.2.0-400K-CRUISE-CONTROL
// Compression utilities for data storage

/**
 * Data Compression
 * Compresses and decompresses data
 */
export class DataCompression {
  /**
   * Compress string using LZ-string style algorithm (simplified)
   */
  compress(data: string): string {
    // Simplified compression - in production, use actual compression library
    // This is a placeholder that returns base64 encoded data
    const encoded = btoa(encodeURIComponent(data));
    return encoded;
  }

  /**
   * Decompress string
   */
  decompress(compressed: string): string {
    try {
      return decodeURIComponent(atob(compressed));
    } catch (error) {
      throw new Error('Failed to decompress data');
    }
  }

  /**
   * Compress JSON object
   */
  compressJSON(obj: any): string {
    const json = JSON.stringify(obj);
    return this.compress(json);
  }

  /**
   * Decompress to JSON object
   */
  decompressJSON(compressed: string): any {
    const json = this.decompress(compressed);
    return JSON.parse(json);
  }

  /**
   * Calculate compression ratio
   */
  getCompressionRatio(original: string, compressed: string): number {
    if (original.length === 0) {
      return 0;
    }
    return compressed.length / original.length;
  }
}
