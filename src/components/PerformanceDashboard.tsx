// LIGHTSPEED: Real-time performance dashboard
// Shows deployment metrics, latency budgets, and edge health

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, XCircle, Clock, Zap } from 'lucide-react';
import { getLatencyMonitor } from '@/lib/lightspeed/latency-monitor';

interface HealthMetrics {
  status: 'healthy' | 'degraded' | 'unhealthy';
  cold_start_edge_ms?: number;
  client_glass_p95_ms?: number;
  deploy_duration_ms?: number;
  checks: Array<{
    id: string;
    status: 'pass' | 'fail';
    latency_ms: number;
    threshold_ms: number;
    critical: boolean;
  }>;
}

export function PerformanceDashboard() {
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [localMetrics, setLocalMetrics] = useState(getLatencyMonitor().getMeasurements());

  useEffect(() => {
    // Fetch health metrics
    const fetchHealth = async () => {
      try {
        const response = await fetch('/api/health');
        const data = await response.json();
        setHealthMetrics(data);
      } catch (error) {
        console.error('Failed to fetch health metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 30000); // Update every 30s

    // Update local metrics every 5s
    const localInterval = setInterval(() => {
      setLocalMetrics(getLatencyMonitor().getMeasurements());
    }, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(localInterval);
    };
  }, []);

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-muted-foreground">Loading performance metrics...</p>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      healthy: 'default',
      degraded: 'secondary',
      unhealthy: 'destructive',
      pass: 'default',
      fail: 'destructive',
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'default'}>
        {status === 'pass' && <CheckCircle className="w-3 h-3 mr-1" />}
        {status === 'fail' && <XCircle className="w-3 h-3 mr-1" />}
        {status.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">LIGHTSPEED Performance Dashboard</h2>
        <p className="text-muted-foreground">
          Real-time metrics for sub-100ms client-to-glass performance
        </p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="latency">Latency Budgets</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Overall Status */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">System Status</h3>
              {healthMetrics && getStatusBadge(healthMetrics.status)}
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cold Start Edge</p>
                <p className="text-2xl font-bold">
                  {healthMetrics?.cold_start_edge_ms ?? '—'}ms
                </p>
                <p className="text-xs text-muted-foreground">Target: ≤500ms</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Client-to-Glass P95</p>
                <p className="text-2xl font-bold">
                  {healthMetrics?.client_glass_p95_ms ?? '—'}ms
                </p>
                <p className="text-xs text-muted-foreground">Target: ≤100ms</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Last Deploy</p>
                <p className="text-2xl font-bold">
                  {healthMetrics?.deploy_duration_ms
                    ? `${(healthMetrics.deploy_duration_ms / 1000).toFixed(1)}s`
                    : '—'}
                </p>
                <p className="text-xs text-muted-foreground">Target: ≤120s</p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="latency" className="space-y-4">
          {/* Latency Budget Checks */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Latency Budget Checks</h3>
            <div className="space-y-3">
              {healthMetrics?.checks.map((check) => (
                <div
                  key={check.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getStatusBadge(check.status)}
                    <div>
                      <p className="font-medium">{check.id.replace(/_/g, ' ')}</p>
                      <p className="text-sm text-muted-foreground">
                        {check.latency_ms}ms / {check.threshold_ms}ms
                      </p>
                    </div>
                  </div>
                  {check.critical && (
                    <Badge variant="outline" className="text-xs">
                      Critical
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Local Metrics */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Client-Side Metrics</h3>
            <div className="space-y-2">
              {localMetrics.length > 0 ? (
                localMetrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 border rounded"
                  >
                    <span className="text-sm font-medium">{metric.layer}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">
                        {metric.measured_ms}ms / {metric.budget_ms}ms
                      </span>
                      {metric.passed ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No measurements yet</p>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="deployment" className="space-y-4">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Deployment Metrics</h3>
            {healthMetrics?.deploy_duration_ms ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Last Deployment Duration</span>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono">
                      {healthMetrics.deploy_duration_ms / 1000}s
                    </span>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      healthMetrics.deploy_duration_ms <= 120000
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                    style={{
                      width: `${Math.min(
                        (healthMetrics.deploy_duration_ms / 120000) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Target: ≤120s ({(healthMetrics.deploy_duration_ms / 1000).toFixed(1)}s)
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Deployment metrics not available
              </p>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
