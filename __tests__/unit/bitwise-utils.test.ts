// Tests - Unit: Bitwise Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { BitwiseUtils } from '@/lib/bitwise/bitwise-utils';

describe('Bitwise Utils', () => {
  it('should check if bit is set', () => {
    const value = 0b1010; // Binary: 1010
    expect(BitwiseUtils.isBitSet(value, 1)).toBe(true);
    expect(BitwiseUtils.isBitSet(value, 0)).toBe(false);
    expect(BitwiseUtils.isBitSet(value, 3)).toBe(true);
  });

  it('should set bit', () => {
    const value = 0b0000;
    const result = BitwiseUtils.setBit(value, 2);
    expect(result).toBe(0b0100);
  });

  it('should clear bit', () => {
    const value = 0b1111;
    const result = BitwiseUtils.clearBit(value, 1);
    expect(result).toBe(0b1101);
  });

  it('should toggle bit', () => {
    const value = 0b1010;
    const result = BitwiseUtils.toggleBit(value, 0);
    expect(result).toBe(0b1011);
  });

  it('should count set bits', () => {
    expect(BitwiseUtils.countBits(0b1010)).toBe(2);
    expect(BitwiseUtils.countBits(0b1111)).toBe(4);
    expect(BitwiseUtils.countBits(0)).toBe(0);
  });

  it('should check if power of two', () => {
    expect(BitwiseUtils.isPowerOfTwo(8)).toBe(true);
    expect(BitwiseUtils.isPowerOfTwo(7)).toBe(false);
    expect(BitwiseUtils.isPowerOfTwo(16)).toBe(true);
  });

  it('should get next power of two', () => {
    expect(BitwiseUtils.nextPowerOfTwo(7)).toBe(8);
    expect(BitwiseUtils.nextPowerOfTwo(15)).toBe(16);
    expect(BitwiseUtils.nextPowerOfTwo(17)).toBe(32);
  });
});
