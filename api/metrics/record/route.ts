// API - Metrics Recording
// v2.2.0-400K-CRUISE-CONTROL
// Record metrics

import { NextRequest, NextResponse } from 'next/server';
import { MetricsCollector } from '@/lib/metrics/metrics-collector';

const collector = new MetricsCollector();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, name, value, tags } = body;

    switch (type) {
      case 'metric':
        collector.record(name, value, tags);
        break;
      case 'counter':
        collector.increment(name, tags);
        break;
      case 'histogram':
        collector.histogram(name, value, tags);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid metric type' },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

    let result: any = {};

    if (type === 'all' || type === 'metrics') {
      result.metrics = collector.getMetrics();
    }

    if (type === 'all' || type === 'counters') {
      result.counters = collector.getCounters();
    }

    if (type === 'histogram') {
      const name = searchParams.get('name');
      const tags = searchParams.get('tags') ? JSON.parse(searchParams.get('tags')!) : undefined;
      if (name) {
        result.stats = collector.getHistogramStats(name, tags);
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
