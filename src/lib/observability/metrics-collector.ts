// Observability - Metrics Collector
// v2.2.0-400K-CRUISE-CONTROL
// Collects and aggregates application metrics

/**
 * Metrics Collector
 * Collects custom metrics and forwards to monitoring system
 */
export class MetricsCollector {
  private metrics: Map<string, number[]> = new Map();
  private counters: Map<string, number> = new Map();

  /**
   * Record metric value
   */
  record(metricName: string, value: number, tags?: Record<string, string>): void {
    const key = this.buildKey(metricName, tags);
    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }
    this.metrics.get(key)!.push(value);
  }

  /**
   * Increment counter
   */
  increment(counterName: string, value: number = 1, tags?: Record<string, string>): void {
    const key = this.buildKey(counterName, tags);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);
  }

  /**
   * Get metric statistics
   */
  getStats(metricName: string, tags?: Record<string, string>): MetricStats {
    const key = this.buildKey(metricName, tags);
    const values = this.metrics.get(key) || [];

    if (values.length === 0) {
      return {
        count: 0,
        sum: 0,
        avg: 0,
        min: 0,
        max: 0,
        p50: 0,
        p95: 0,
        p99: 0,
      };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      count: values.length,
      sum,
      avg: sum / values.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: this.percentile(sorted, 0.5),
      p95: this.percentile(sorted, 0.95),
      p99: this.percentile(sorted, 0.99),
    };
  }

  /**
   * Get counter value
   */
  getCounter(counterName: string, tags?: Record<string, string>): number {
    const key = this.buildKey(counterName, tags);
    return this.counters.get(key) || 0;
  }

  /**
   * Flush metrics to backend
   */
  async flush(): Promise<void> {
    const metrics = Array.from(this.metrics.entries()).map(([key, values]) => ({
      name: key,
      values,
      stats: this.getStats(key),
    }));

    const counters = Array.from(this.counters.entries()).map(([key, value]) => ({
      name: key,
      value,
    }));

    // Send to metrics endpoint
    await fetch('/api/metrics', {
      method: 'POST',
      body: JSON.stringify({ metrics, counters }),
    });

    // Clear after flush
    this.metrics.clear();
    this.counters.clear();
  }

  /**
   * Build metric key with tags
   */
  private buildKey(name: string, tags?: Record<string, string>): string {
    if (!tags || Object.keys(tags).length === 0) {
      return name;
    }

    const tagString = Object.entries(tags)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join(',');

    return `${name}{${tagString}}`;
  }

  /**
   * Calculate percentile
   */
  private percentile(sorted: number[], p: number): number {
    const index = Math.ceil(sorted.length * p) - 1;
    return sorted[Math.max(0, index)];
  }
}

export interface MetricStats {
  count: number;
  sum: number;
  avg: number;
  min: number;
  max: number;
  p50: number;
  p95: number;
  p99: number;
}
