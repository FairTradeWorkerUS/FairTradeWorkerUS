// Tests - Unit: Math Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { MathUtils } from '@/lib/math/math-utils';

describe('Math Utils', () => {
  it('should clamp values', () => {
    expect(MathUtils.clamp(5, 0, 10)).toBe(5);
    expect(MathUtils.clamp(-5, 0, 10)).toBe(0);
    expect(MathUtils.clamp(15, 0, 10)).toBe(10);
  });

  it('should perform linear interpolation', () => {
    expect(MathUtils.lerp(0, 10, 0.5)).toBe(5);
    expect(MathUtils.lerp(0, 10, 0)).toBe(0);
    expect(MathUtils.lerp(0, 10, 1)).toBe(10);
  });

  it('should calculate average', () => {
    expect(MathUtils.average([1, 2, 3, 4, 5])).toBe(3);
    expect(MathUtils.average([10, 20])).toBe(15);
    expect(MathUtils.average([])).toBe(0);
  });

  it('should calculate median', () => {
    expect(MathUtils.median([1, 3, 5])).toBe(3);
    expect(MathUtils.median([1, 2, 3, 4])).toBe(2.5);
  });

  it('should calculate percentage', () => {
    expect(MathUtils.percentage(25, 100)).toBe(25);
    expect(MathUtils.percentage(50, 200)).toBe(25);
  });

  it('should calculate GCD', () => {
    expect(MathUtils.gcd(48, 18)).toBe(6);
    expect(MathUtils.gcd(17, 5)).toBe(1);
  });

  it('should calculate LCM', () => {
    expect(MathUtils.lcm(4, 6)).toBe(12);
    expect(MathUtils.lcm(5, 7)).toBe(35);
  });
});
