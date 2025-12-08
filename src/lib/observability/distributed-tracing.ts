// Observability - Distributed Tracing
// v2.2.0-400K-CRUISE-CONTROL
// Implements distributed tracing with OpenTelemetry

/**
 * Distributed Tracer
 * Creates and manages trace spans across services
 */
export class DistributedTracer {
  private currentTrace: Trace | null = null;
  private spans: Map<string, Span> = new Map();

  /**
   * Start new trace
   */
  startTrace(operationName: string, traceId?: string): Trace {
    const id = traceId || this.generateTraceId();
    const trace: Trace = {
      id,
      operationName,
      startTime: Date.now(),
      spans: [],
    };

    this.currentTrace = trace;
    return trace;
  }

  /**
   * Start span
   */
  startSpan(spanName: string, parentSpanId?: string): Span {
    const spanId = this.generateSpanId();
    const span: Span = {
      id: spanId,
      traceId: this.currentTrace?.id || '',
      parentSpanId,
      name: spanName,
      startTime: Date.now(),
      tags: {},
      logs: [],
    };

    this.spans.set(spanId, span);
    if (this.currentTrace) {
      this.currentTrace.spans.push(span);
    }

    return span;
  }

  /**
   * End span
   */
  endSpan(spanId: string, status: 'success' | 'error', error?: Error): void {
    const span = this.spans.get(spanId);
    if (!span) return;

    span.endTime = Date.now();
    span.duration = span.endTime - span.startTime;
    span.status = status;

    if (error) {
      span.error = {
        message: error.message,
        stack: error.stack,
      };
    }

    // Send to tracing backend
    this.sendSpan(span);
  }

  /**
   * Add tag to span
   */
  addTag(spanId: string, key: string, value: string | number | boolean): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.tags[key] = value;
    }
  }

  /**
   * Add log to span
   */
  addLog(spanId: string, message: string, level: 'info' | 'warn' | 'error'): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.logs.push({
        timestamp: Date.now(),
        message,
        level,
      });
    }
  }

  /**
   * Send span to backend
   */
  private async sendSpan(span: Span): Promise<void> {
    await fetch('/api/tracing/spans', {
      method: 'POST',
      body: JSON.stringify(span),
    });
  }

  /**
   * Generate trace ID
   */
  private generateTraceId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }

  /**
   * Generate span ID
   */
  private generateSpanId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}

export interface Trace {
  id: string;
  operationName: string;
  startTime: number;
  spans: Span[];
}

export interface Span {
  id: string;
  traceId: string;
  parentSpanId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  status?: 'success' | 'error';
  tags: Record<string, string | number | boolean>;
  logs: Array<{
    timestamp: number;
    message: string;
    level: 'info' | 'warn' | 'error';
  }>;
  error?: {
    message: string;
    stack?: string;
  };
}
