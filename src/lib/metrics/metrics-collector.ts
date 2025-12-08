// Enterprise CRM - Metrics Collector
// v2.2.0-400K-CRUISE-CONTROL
// Collect and aggregate metrics

export interface Metric {
  name: string;
  value: number;
  timestamp: number;
  tags?: Record<string, string>;
}

export interface Counter {
  name: string;
  value: number;
  tags?: Record<string, string>;
}

export interface Histogram {
  name: string;
  values: number[];
  tags?: Record<string, string>;
}

/**
 * Metrics Collector
 * Collects and aggregates metrics
 */
export class MetricsCollector {
  private metrics: Metric[] = [];
  private counters: Map<string, Counter> = new Map();
  private histograms: Map<string, Histogram> = new Map();

  /**
   * Record a metric
   */
  record(name: string, value: number, tags?: Record<string, string>): void {
    this.metrics.push({
      name,
      value,
      timestamp: Date.now(),
      tags,
    });
  }

  /**
   * Increment counter
   */
  increment(name: string, tags?: Record<string, string>): void {
    const key = this.getKey(name, tags);
    const counter = this.counters.get(key);

    if (counter) {
      counter.value++;
    } else {
      this.counters.set(key, {
        name,
        value: 1,
        tags,
      });
    }
  }

  /**
   * Record histogram value
   */
  histogram(name: string, value: number, tags?: Record<string, string>): void {
    const key = this.getKey(name, tags);
    const histogram = this.histograms.get(key);

    if (histogram) {
      histogram.values.push(value);
    } else {
      this.histograms.set(key, {
        name,
        values: [value],
        tags,
      });
    }
  }

  /**
   * Get metrics
   */
  getMetrics(): Metric[] {
    return [...this.metrics];
  }

  /**
   * Get counters
   */
  getCounters(): Counter[] {
    return Array.from(this.counters.values());
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(name: string, tags?: Record<string, string>): {
    min: number;
    max: number;
    mean: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const key = this.getKey(name, tags);
    const histogram = this.histograms.get(key);

    if (!histogram || histogram.values.length === 0) {
      return null;
    }

    const sorted = [...histogram.values].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const mean = sum / sorted.length;

    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      mean,
      p50: this.percentile(sorted, 50),
      p95: this.percentile(sorted, 95),
      p99: this.percentile(sorted, 99),
    };
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
    this.counters.clear();
    this.histograms.clear();
  }

  /**
   * Get key for maps
   */
  private getKey(name: string, tags?: Record<string, string>): string {
    if (!tags) {
      return name;
    }
    const tagStr = Object.entries(tags)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    return `${name}:${tagStr}`;
  }

  /**
   * Calculate percentile
   */
  private percentile(sorted: number[], p: number): number {
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }
}
