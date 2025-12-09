// Tests - Unit: Metrics Aggregator
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { MetricsAggregator } from '@/lib/metrics/metrics-aggregator';

describe('Metrics Aggregator', () => {
  it('should record and aggregate metrics', () => {
    const aggregator = new MetricsAggregator(60000);

    aggregator.record({ name: 'response_time', value: 100 });
    aggregator.record({ name: 'response_time', value: 200 });
    aggregator.record({ name: 'response_time', value: 150 });

    const aggregated = aggregator.aggregate('response_time');
    expect(aggregated).toBeDefined();
    expect(aggregated?.count).toBe(3);
    expect(aggregated?.avg).toBe(150);
    expect(aggregated?.min).toBe(100);
    expect(aggregated?.max).toBe(200);
  });

  it('should calculate percentiles', () => {
    const aggregator = new MetricsAggregator(60000);

    const values = Array.from({ length: 100 }, (_, i) => i + 1);
    for (const value of values) {
      aggregator.record({ name: 'metric', value });
    }

    const aggregated = aggregator.aggregate('metric');
    expect(aggregated?.p50).toBeCloseTo(50.5, 1);
    expect(aggregated?.p95).toBeGreaterThan(90);
  });

  it('should aggregate all metrics', () => {
    const aggregator = new MetricsAggregator(60000);

    aggregator.record({ name: 'metric1', value: 10 });
    aggregator.record({ name: 'metric2', value: 20 });

    const all = aggregator.aggregateAll();
    expect(all.size).toBe(2);
    expect(all.has('metric1')).toBe(true);
    expect(all.has('metric2')).toBe(true);
  });
});
