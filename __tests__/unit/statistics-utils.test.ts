// Tests - Unit: Statistics Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { StatisticsUtils } from '@/lib/statistics/statistics-utils';

describe('Statistics Utils', () => {
  it('should calculate mean', () => {
    expect(StatisticsUtils.mean([1, 2, 3, 4, 5])).toBe(3);
    expect(StatisticsUtils.mean([10, 20])).toBe(15);
  });

  it('should calculate median', () => {
    expect(StatisticsUtils.median([1, 3, 5])).toBe(3);
    expect(StatisticsUtils.median([1, 2, 3, 4])).toBe(2.5);
  });

  it('should calculate mode', () => {
    expect(StatisticsUtils.mode([1, 2, 2, 3, 3, 3])).toBe(3);
    expect(StatisticsUtils.mode([1, 2, 3])).toBe(1);
  });

  it('should calculate standard deviation', () => {
    const values = [2, 4, 4, 4, 5, 5, 7, 9];
    const sd = StatisticsUtils.standardDeviation(values);
    expect(sd).toBeGreaterThan(0);
  });

  it('should calculate percentile', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(StatisticsUtils.percentile(values, 50)).toBe(5.5);
    expect(StatisticsUtils.percentile(values, 90)).toBeGreaterThan(9);
  });

  it('should calculate correlation', () => {
    const x = [1, 2, 3, 4, 5];
    const y = [2, 4, 6, 8, 10];
    const corr = StatisticsUtils.correlation(x, y);
    expect(corr).toBeCloseTo(1, 5);
  });

  it('should detect outliers', () => {
    const values = [1, 2, 3, 4, 5, 100]; // 100 is an outlier
    const outliers = StatisticsUtils.detectOutliers(values);
    expect(outliers).toContain(100);
  });
});
