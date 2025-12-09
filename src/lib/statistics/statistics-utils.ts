// Enterprise CRM - Statistics Utils
// v2.2.0-400K-CRUISE-CONTROL
// Statistical calculation utilities

/**
 * Statistics Utils
 * Utility functions for statistical calculations
 */
export class StatisticsUtils {
  /**
   * Calculate mean
   */
  static mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  /**
   * Calculate median
   */
  static median(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  /**
   * Calculate mode
   */
  static mode(values: number[]): number | null {
    if (values.length === 0) return null;

    const frequency: Record<number, number> = {};
    let maxFreq = 0;
    let mode: number | null = null;

    for (const val of values) {
      frequency[val] = (frequency[val] || 0) + 1;
      if (frequency[val] > maxFreq) {
        maxFreq = frequency[val];
        mode = val;
      }
    }

    return mode;
  }

  /**
   * Calculate standard deviation
   */
  static standardDeviation(values: number[], sample: boolean = false): number {
    if (values.length === 0) return 0;
    const mean = this.mean(values);
    const variance = this.variance(values, sample);
    return Math.sqrt(variance);
  }

  /**
   * Calculate variance
   */
  static variance(values: number[], sample: boolean = false): number {
    if (values.length === 0) return 0;
    const mean = this.mean(values);
    const sumSquaredDiffs = values.reduce(
      (sum, val) => sum + Math.pow(val - mean, 2),
      0
    );
    const divisor = sample ? values.length - 1 : values.length;
    return sumSquaredDiffs / divisor;
  }

  /**
   * Calculate percentile
   */
  static percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = (p / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;

    if (lower === upper) {
      return sorted[lower];
    }

    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  }

  /**
   * Calculate quartiles
   */
  static quartiles(values: number[]): {
    q1: number;
    q2: number;
    q3: number;
  } {
    return {
      q1: this.percentile(values, 25),
      q2: this.percentile(values, 50),
      q3: this.percentile(values, 75),
    };
  }

  /**
   * Calculate interquartile range
   */
  static iqr(values: number[]): number {
    const { q1, q3 } = this.quartiles(values);
    return q3 - q1;
  }

  /**
   * Calculate correlation coefficient
   */
  static correlation(x: number[], y: number[]): number {
    if (x.length !== y.length || x.length === 0) return 0;

    const meanX = this.mean(x);
    const meanY = this.mean(y);

    let numerator = 0;
    let sumSquaredDiffX = 0;
    let sumSquaredDiffY = 0;

    for (let i = 0; i < x.length; i++) {
      const diffX = x[i] - meanX;
      const diffY = y[i] - meanY;
      numerator += diffX * diffY;
      sumSquaredDiffX += diffX * diffX;
      sumSquaredDiffY += diffY * diffY;
    }

    const denominator = Math.sqrt(sumSquaredDiffX * sumSquaredDiffY);
    return denominator === 0 ? 0 : numerator / denominator;
  }

  /**
   * Detect outliers using IQR method
   */
  static detectOutliers(values: number[]): number[] {
    const { q1, q3 } = this.quartiles(values);
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    return values.filter(val => val < lowerBound || val > upperBound);
  }
}
