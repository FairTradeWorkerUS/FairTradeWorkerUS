// LIGHTSPEED: Runtime latency budget monitoring
// Measures and enforces 100ms client-to-glass budget

interface LatencyBudget {
  layer: string;
  budget_ms: number;
  measured_ms: number;
  passed: boolean;
}

const LATENCY_BUDGETS: Record<string, number> = {
  dns_tls: 20,
  edge_function: 30,
  postgres_query: 20,
  react_render_rsc: 20,
  client_hydrate: 10,
};

export class LatencyMonitor {
  private measurements: LatencyBudget[] = [];
  private startTime: number = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.startTime = performance.now();
    }
  }

  /**
   * Start measuring a layer
   */
  start(layer: string): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const start = performance.now();
    
    return () => {
      const end = performance.now();
      const measured_ms = Math.round(end - start);
      const budget_ms = LATENCY_BUDGETS[layer] || 100;
      
      this.measurements.push({
        layer,
        budget_ms,
        measured_ms,
        passed: measured_ms <= budget_ms,
      });

      // Emit warning if exceeded
      if (measured_ms > budget_ms) {
        console.warn(
          `[LIGHTSPEED] Latency budget exceeded for ${layer}: ` +
          `${measured_ms}ms > ${budget_ms}ms`
        );
      }
    };
  }

  /**
   * Get total client-to-glass latency
   */
  getTotalLatency(): number {
    if (typeof window === 'undefined') {
      return 0;
    }

    return Math.round(performance.now() - this.startTime);
  }

  /**
   * Get all measurements
   */
  getMeasurements(): LatencyBudget[] {
    return [...this.measurements];
  }

  /**
   * Check if total budget passed (100ms)
   */
  checkTotalBudget(): boolean {
    const total = this.getTotalLatency();
    return total <= 100;
  }

  /**
   * Emit metrics (fire-and-forget)
   */
  emitMetrics(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const total = this.getTotalLatency();
    const passed = this.checkTotalBudget();

    // Send to metrics endpoint (fire-and-forget)
    fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events: [
          {
            name: 'client_glass_latency',
            tags: {
              passed: passed.toString(),
              total_ms: total.toString(),
            },
            value: total,
            timestamp: Date.now(),
          },
          ...this.measurements.map(m => ({
            name: `latency_${m.layer}`,
            tags: {
              passed: m.passed.toString(),
              budget_ms: m.budget_ms.toString(),
            },
            value: m.measured_ms,
            timestamp: Date.now(),
          })),
        ],
      }),
    }).catch(() => {
      // Silent fail
    });
  }
}

// Global instance
let globalMonitor: LatencyMonitor | null = null;

export function getLatencyMonitor(): LatencyMonitor {
  if (!globalMonitor) {
    globalMonitor = new LatencyMonitor();
  }
  return globalMonitor;
}
