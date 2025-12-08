// Tests - Unit: Metrics Collector
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, beforeEach } from 'vitest';
import { MetricsCollector } from '@/lib/metrics/metrics-collector';

describe('Metrics Collector', () => {
  let collector: MetricsCollector;

  beforeEach(() => {
    collector = new MetricsCollector();
  });

  it('should record metrics', () => {
    collector.record('test.metric', 100);
    collector.record('test.metric', 200);

    const metrics = collector.getMetrics();
    expect(metrics).toHaveLength(2);
    expect(metrics[0].value).toBe(100);
    expect(metrics[1].value).toBe(200);
  });

  it('should increment counters', () => {
    collector.increment('test.counter');
    collector.increment('test.counter');

    const counters = collector.getCounters();
    const counter = counters.find(c => c.name === 'test.counter');
    expect(counter?.value).toBe(2);
  });

  it('should record histogram values', () => {
    collector.histogram('test.histogram', 10);
    collector.histogram('test.histogram', 20);
    collector.histogram('test.histogram', 30);

    const stats = collector.getHistogramStats('test.histogram');
    expect(stats).not.toBeNull();
    expect(stats?.min).toBe(10);
    expect(stats?.max).toBe(30);
    expect(stats?.mean).toBe(20);
  });

  it('should calculate percentiles', () => {
    const values = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    values.forEach(v => collector.histogram('test.percentile', v));

    const stats = collector.getHistogramStats('test.percentile');
    expect(stats?.p50).toBe(50);
    expect(stats?.p95).toBeGreaterThanOrEqual(90);
    expect(stats?.p99).toBeGreaterThanOrEqual(95);
  });

  it('should clear metrics', () => {
    collector.record('test.metric', 100);
    collector.increment('test.counter');

    collector.clear();

    expect(collector.getMetrics()).toHaveLength(0);
    expect(collector.getCounters()).toHaveLength(0);
  });
});
