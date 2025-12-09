// Enterprise CRM - Metrics Aggregator
// v2.2.0-400K-CRUISE-CONTROL
// Metrics aggregation utilities

export interface Metric {
  name: string;
  value: number;
  timestamp: Date;
  tags?: Record<string, string>;
}

export interface AggregatedMetric {
  name: string;
  count: number;
  sum: number;
  min: number;
  max: number;
  avg: number;
  p50: number;
  p95: number;
  p99: number;
}

/**
 * Metrics Aggregator
 * Utility for aggregating metrics over time windows
 */
export class MetricsAggregator {
  private metrics: Metric[] = [];
  private windowSize: number; // milliseconds

  constructor(windowSize: number = 60000) {
    this.windowSize = windowSize;
  }

  /**
   * Record metric
   */
  record(metric: Metric): void {
    this.metrics.push({
      ...metric,
      timestamp: new Date(),
    });

    // Clean old metrics
    this.cleanOld();
  }

  /**
   * Aggregate metrics by name
   */
  aggregate(name: string, windowMs?: number): AggregatedMetric | null {
    const window = windowMs || this.windowSize;
    const cutoff = new Date(Date.now() - window);
    const relevant = this.metrics.filter(
      m => m.name === name && m.timestamp >= cutoff
    );

    if (relevant.length === 0) return null;

    const values = relevant.map(m => m.value).sort((a, b) => a - b);
    const sum = values.reduce((acc, v) => acc + v, 0);

    return {
      name,
      count: values.length,
      sum,
      min: values[0],
      max: values[values.length - 1],
      avg: sum / values.length,
      p50: this.percentile(values, 50),
      p95: this.percentile(values, 95),
      p99: this.percentile(values, 99),
    };
  }

  /**
   * Get all aggregations
   */
  aggregateAll(windowMs?: number): Map<string, AggregatedMetric> {
    const window = windowMs || this.windowSize;
    const cutoff = new Date(Date.now() - window);
    const relevant = this.metrics.filter(m => m.timestamp >= cutoff);

    const byName = new Map<string, number[]>();
    for (const metric of relevant) {
      if (!byName.has(metric.name)) {
        byName.set(metric.name, []);
      }
      byName.get(metric.name)!.push(metric.value);
    }

    const aggregations = new Map<string, AggregatedMetric>();
    for (const [name, values] of byName.entries()) {
      const sorted = values.sort((a, b) => a - b);
      const sum = values.reduce((acc, v) => acc + v, 0);

      aggregations.set(name, {
        name,
        count: values.length,
        sum,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        avg: sum / values.length,
        p50: this.percentile(sorted, 50),
        p95: this.percentile(sorted, 95),
        p99: this.percentile(sorted, 99),
      });
    }

    return aggregations;
  }

  /**
   * Calculate percentile
   */
  private percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const index = (p / 100) * (values.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;

    if (lower === upper) {
      return values[lower];
    }

    return values[lower] * (1 - weight) + values[upper] * weight;
  }

  /**
   * Clean old metrics
   */
  private cleanOld(): void {
    const cutoff = new Date(Date.now() - this.windowSize * 2);
    this.metrics = this.metrics.filter(m => m.timestamp >= cutoff);
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
  }
}
