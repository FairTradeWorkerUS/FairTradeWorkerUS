// SCALE: Health check endpoint for monitoring
// LIGHTSPEED: Enhanced with latency budgets and edge metrics
import { createClient } from '@supabase/supabase-js';
import { Redis } from '@upstash/redis';

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.VITE_UPSTASH_REDIS_REST_URL || '';
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.VITE_UPSTASH_REDIS_REST_TOKEN || '';

interface HealthCheck {
  id: string;
  max_ms: number;
  required: boolean;
  critical: boolean;
  unit?: string;
}

const LIGHTSPEED_CHECKS: HealthCheck[] = [
  { id: 'cold_start_edge', max_ms: 500, required: true, critical: true },
  { id: 'client_glass_p95', max_ms: 100, required: true, critical: true },
  { id: 'deploy_duration', max_ms: 120000, required: true, critical: true, unit: 'ms' },
];

export async function GET(): Promise<Response> {
  const startTime = performance.now();
  const health: {
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: string;
    services: Record<string, { status: 'up' | 'down'; latency?: number }>;
    checks: Array<{
      id: string;
      status: 'pass' | 'fail';
      latency_ms: number;
      threshold_ms: number;
      critical: boolean;
    }>;
    lightspeed: {
      cold_start_edge_ms?: number;
      client_glass_p95_ms?: number;
      deploy_duration_ms?: number;
    };
  } = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {},
    checks: [],
    lightspeed: {},
  };

  // Check Supabase
  try {
    const start = performance.now();
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      await supabase.from('kv_default').select('id').limit(1);
      const latency = Math.round(performance.now() - start);
      health.services.supabase = { status: 'up', latency };
      
      // Check against latency budget (20ms for Postgres query)
      if (latency > 20) {
        health.checks.push({
          id: 'supabase_query_latency',
          status: 'fail',
          latency_ms: latency,
          threshold_ms: 20,
          critical: false,
        });
        if (health.status === 'healthy') health.status = 'degraded';
      }
    } else {
      health.services.supabase = { status: 'down' };
      health.status = 'degraded';
    }
  } catch (error) {
    health.services.supabase = { status: 'down' };
    health.status = 'unhealthy';
  }

  // Check Redis
  try {
    const start = performance.now();
    if (redisUrl && redisToken) {
      const redis = new Redis({ url: redisUrl, token: redisToken });
      await redis.ping();
      const latency = Math.round(performance.now() - start);
      health.services.redis = { status: 'up', latency };
    } else {
      health.services.redis = { status: 'down' };
      if (health.status === 'healthy') health.status = 'degraded';
    }
  } catch (error) {
    health.services.redis = { status: 'down' };
    health.status = 'unhealthy';
  }

  // LIGHTSPEED: Cold start edge measurement
  // This measures the endpoint response time (proxy for edge function cold start)
  const totalLatency = Math.round(performance.now() - startTime);
  health.lightspeed.cold_start_edge_ms = totalLatency;
  
  const coldStartCheck = LIGHTSPEED_CHECKS.find(c => c.id === 'cold_start_edge');
  if (coldStartCheck) {
    const passed = totalLatency <= coldStartCheck.max_ms;
    health.checks.push({
      id: 'cold_start_edge',
      status: passed ? 'pass' : 'fail',
      latency_ms: totalLatency,
      threshold_ms: coldStartCheck.max_ms,
      critical: coldStartCheck.critical,
    });
    if (!passed && health.status === 'healthy') {
      health.status = coldStartCheck.critical ? 'unhealthy' : 'degraded';
    }
  }

  // LIGHTSPEED: Client-to-glass P95 (estimated from request timing)
  // In production, this would come from real user monitoring (RUM)
  // For now, we estimate based on endpoint latency
  const estimatedClientGlass = totalLatency + 30; // Add 30ms for client processing
  health.lightspeed.client_glass_p95_ms = estimatedClientGlass;
  
  const clientGlassCheck = LIGHTSPEED_CHECKS.find(c => c.id === 'client_glass_p95');
  if (clientGlassCheck) {
    const passed = estimatedClientGlass <= clientGlassCheck.max_ms;
    health.checks.push({
      id: 'client_glass_p95',
      status: passed ? 'pass' : 'fail',
      latency_ms: estimatedClientGlass,
      threshold_ms: clientGlassCheck.max_ms,
      critical: clientGlassCheck.critical,
    });
    if (!passed && health.status === 'healthy') {
      health.status = clientGlassCheck.critical ? 'unhealthy' : 'degraded';
    }
  }

  // LIGHTSPEED: Deploy duration (from environment or cache)
  // This should be set by the deployment pipeline
  const deployDuration = process.env.DEPLOY_DURATION_MS 
    ? parseInt(process.env.DEPLOY_DURATION_MS, 10)
    : undefined;
  
  if (deployDuration !== undefined) {
    health.lightspeed.deploy_duration_ms = deployDuration;
    const deployCheck = LIGHTSPEED_CHECKS.find(c => c.id === 'deploy_duration');
    if (deployCheck) {
      const passed = deployDuration <= deployCheck.max_ms;
      health.checks.push({
        id: 'deploy_duration',
        status: passed ? 'pass' : 'fail',
        latency_ms: deployDuration,
        threshold_ms: deployCheck.max_ms,
        critical: deployCheck.critical,
      });
      if (!passed && health.status === 'healthy') {
        health.status = deployCheck.critical ? 'unhealthy' : 'degraded';
      }
    }
  }

  const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;

  return new Response(JSON.stringify(health), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Response-Time': `${totalLatency}ms`,
      'Server-Timing': `total;dur=${totalLatency}`,
    },
  });
}
