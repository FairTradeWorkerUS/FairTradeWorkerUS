// Client-side Metrics Collection
// Fire-and-forget metrics for observability

interface MetricEvent {
  name: string;
  tags?: Record<string, string>;
  value?: number;
  timestamp: number;
}

class MetricsCollector {
  private queue: MetricEvent[] = [];
  private batchSize = 20;
  private flushInterval = 10000; // 10 seconds
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isFlushing = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.startFlushTimer();
    }
  }

  /**
   * Emit a metric event
   */
  emit(name: string, tags?: Record<string, string>, value?: number): void {
    if (typeof window === 'undefined') return;

    this.queue.push({
      name,
      tags,
      value,
      timestamp: Date.now(),
    });

    // Flush if queue is full
    if (this.queue.length >= this.batchSize) {
      this.flush();
    }
  }

  /**
   * Start periodic flush timer
   */
  private startFlushTimer(): void {
    if (this.flushTimer) return;

    this.flushTimer = setInterval(() => {
      if (this.queue.length > 0) {
        this.flush();
      }
    }, this.flushInterval);
  }

  /**
   * Flush metrics to server (fire-and-forget)
   */
  private async flush(): Promise<void> {
    if (this.isFlushing || this.queue.length === 0) return;

    this.isFlushing = true;
    const events = this.queue.splice(0, this.batchSize);

    try {
      // Fire-and-forget POST to metrics endpoint
      fetch('/api/metrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ events }),
        keepalive: true, // Ensures request completes even if page unloads
      }).catch(() => {
        // Silently fail - metrics are best effort
      });
    } catch (error) {
      // Silently fail
    } finally {
      this.isFlushing = false;
    }
  }

  /**
   * Force immediate flush
   */
  forceFlush(): void {
    this.flush();
  }
}

// Singleton instance
export const metrics = new MetricsCollector();

// Convenience functions
export function emitMetric(
  name: string,
  tags?: Record<string, string>,
  value?: number
): void {
  metrics.emit(name, tags, value);
}

// Specific metric helpers
export function emitSilentFail(feature: string): void {
  metrics.emit('interior_silent_fail', { feature });
}

export function emitOfflineQueued(count: number): void {
  metrics.emit('offline_queued', undefined, count);
}

export function emitCircuitOpen(name: string): void {
  metrics.emit('circuit_open', { name });
}
