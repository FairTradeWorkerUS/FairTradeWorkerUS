// Enterprise CRM - Request Tracer
// v2.2.0-400K-CRUISE-CONTROL
// Distributed tracing for requests

export interface TraceSpan {
  id: string;
  parentId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  tags?: Record<string, string>;
  logs?: Array<{ timestamp: number; fields: Record<string, any> }>;
}

export interface Trace {
  traceId: string;
  spans: TraceSpan[];
}

/**
 * Request Tracer
 * Tracks distributed traces across services
 */
export class RequestTracer {
  private traces: Map<string, Trace> = new Map();

  /**
   * Start new trace
   */
  startTrace(traceId: string): Trace {
    const trace: Trace = {
      traceId,
      spans: [],
    };
    this.traces.set(traceId, trace);
    return trace;
  }

  /**
   * Start span
   */
  startSpan(traceId: string, spanId: string, name: string, parentId?: string): TraceSpan {
    const trace = this.traces.get(traceId);
    if (!trace) {
      throw new Error(`Trace ${traceId} not found`);
    }

    const span: TraceSpan = {
      id: spanId,
      parentId,
      name,
      startTime: Date.now(),
      tags: {},
      logs: [],
    };

    trace.spans.push(span);
    return span;
  }

  /**
   * Finish span
   */
  finishSpan(traceId: string, spanId: string, tags?: Record<string, string>): void {
    const trace = this.traces.get(traceId);
    if (!trace) {
      return;
    }

    const span = trace.spans.find(s => s.id === spanId);
    if (!span) {
      return;
    }

    span.endTime = Date.now();
    span.duration = span.endTime - span.startTime;
    if (tags) {
      span.tags = { ...span.tags, ...tags };
    }
  }

  /**
   * Add log to span
   */
  addLog(traceId: string, spanId: string, fields: Record<string, any>): void {
    const trace = this.traces.get(traceId);
    if (!trace) {
      return;
    }

    const span = trace.spans.find(s => s.id === spanId);
    if (!span) {
      return;
    }

    span.logs = span.logs || [];
    span.logs.push({
      timestamp: Date.now(),
      fields,
    });
  }

  /**
   * Get trace
   */
  getTrace(traceId: string): Trace | undefined {
    return this.traces.get(traceId);
  }

  /**
   * Generate trace ID
   */
  generateTraceId(): string {
    return crypto.randomUUID();
  }

  /**
   * Generate span ID
   */
  generateSpanId(): string {
    return crypto.randomUUID();
  }
}
