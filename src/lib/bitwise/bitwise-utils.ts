// Enterprise CRM - Bitwise Utils
// v2.2.0-400K-CRUISE-CONTROL
// Bitwise operation utilities

/**
 * Bitwise Utils
 * Utility functions for bitwise operations
 */
export class BitwiseUtils {
  /**
   * Check if bit is set
   */
  static isBitSet(value: number, bit: number): boolean {
    return (value & (1 << bit)) !== 0;
  }

  /**
   * Set bit
   */
  static setBit(value: number, bit: number): number {
    return value | (1 << bit);
  }

  /**
   * Clear bit
   */
  static clearBit(value: number, bit: number): number {
    return value & ~(1 << bit);
  }

  /**
   * Toggle bit
   */
  static toggleBit(value: number, bit: number): number {
    return value ^ (1 << bit);
  }

  /**
   * Count set bits
   */
  static countBits(value: number): number {
    let count = 0;
    while (value) {
      count += value & 1;
      value >>>= 1;
    }
    return count;
  }

  /**
   * Get bit at position
   */
  static getBit(value: number, bit: number): number {
    return (value >> bit) & 1;
  }

  /**
   * Set multiple bits
   */
  static setBits(value: number, bits: number[]): number {
    let result = value;
    for (const bit of bits) {
      result = this.setBit(result, bit);
    }
    return result;
  }

  /**
   * Clear multiple bits
   */
  static clearBits(value: number, bits: number[]): number {
    let result = value;
    for (const bit of bits) {
      result = this.clearBit(result, bit);
    }
    return result;
  }

  /**
   * Rotate left
   */
  static rotateLeft(value: number, positions: number): number {
    const bits = 32;
    positions = positions % bits;
    return (value << positions) | (value >>> (bits - positions));
  }

  /**
   * Rotate right
   */
  static rotateRight(value: number, positions: number): number {
    const bits = 32;
    positions = positions % bits;
    return (value >>> positions) | (value << (bits - positions));
  }

  /**
   * Check if power of two
   */
  static isPowerOfTwo(value: number): boolean {
    return value > 0 && (value & (value - 1)) === 0;
  }

  /**
   * Get next power of two
   */
  static nextPowerOfTwo(value: number): number {
    if (value <= 0) return 1;
    value--;
    value |= value >> 1;
    value |= value >> 2;
    value |= value >> 4;
    value |= value >> 8;
    value |= value >> 16;
    return value + 1;
  }
}
