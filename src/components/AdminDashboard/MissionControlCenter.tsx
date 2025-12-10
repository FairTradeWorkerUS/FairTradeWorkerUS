/**
 * Mission Control Center Component
 * Enterprise operations dashboard with real-time monitoring, ML model serving,
 * incident management, data quality tracking, and comprehensive system health
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { LoadingState as EnhancedLoadingState } from '@/components/EnhancedLoadingState';
import { EnhancedExport } from '@/components/EnhancedExport';
import { AdvancedSearchAndFilter } from '@/components/AdvancedSearchAndFilter';
import { cn } from '@/lib/utils';
import { format, subDays, subHours, subMinutes } from 'date-fns';
import {
  ChartBar,
  Warning,
  CheckCircle,
  XCircle,
  Lightning,
  Database,
  Cpu,
  HardDrive,
  Network,
  Shield,
  CurrencyDollar,
  TrendUp,
  TrendDown,
  Clock,
  Database as ServerIcon,
  Code,
  ChartBar as BarChartIcon,
} from '@phosphor-icons/react';

// === ENTERPRISE DATA MODELS ===

interface RealTimeMetric {
  timestamp: string;
  value: number;
  percentile?: number;
  anomalyScore?: number;
}

interface DataQualityMetric {
  table: string;
  freshness: number; // minutes
  completeness: number; // %
  accuracy: number; // %
  rowCount: number;
  lastError?: string;
  slaBreach: boolean;
}

interface ModelServingMetric {
  modelName: string;
  version: string;
  latencyP99: number;
  latencyP50: number;
  throughput: number;
  errorRate: number;
  driftScore: number;
  auroc: number;
  featureImportance: Record<string, number>;
  lastDeployed: string;
}

interface Incident {
  id: string;
  severity: 'P1' | 'P2' | 'P3';
  title: string;
  service: string;
  startedAt: string;
  acknowledged: boolean;
  resolved: boolean;
  mttr?: number;
  affectedUsers?: number;
  revenueImpact?: number;
}

interface FeatureFlag {
  name: string;
  status: 'active' | 'ramping' | 'paused';
  rollout: number; // %
  targetCohort: string;
  metrics: {
    control: { conversion: number; revenue: number };
    treatment: { conversion: number; revenue: number };
    significance: number;
  };
}

interface SecurityEvent {
  timestamp: string;
  type: 'login_failure' | 'suspicious_payment' | 'data_exfiltration';
  ip: string;
  userId?: string;
  riskScore: number;
  mitigated: boolean;
}

interface VendorCost {
  vendor: string;
  service: string;
  monthlyCost: number;
  trend: number; // %
  optimizationOpportunity: number;
  slaCompliance: number;
}

interface InfrastructureService {
  service: string;
  cpu: number;
  mem: number;
  latency: number;
  errors: number;
  status: 'healthy' | 'degraded' | 'down';
}

interface PipelineTask {
  task: string;
  status: 'success' | 'running' | 'failed' | 'pending';
  duration: string;
}

interface AutoScalingMetric {
  metric: string;
  value: number;
  threshold: number;
  action: 'scale-out' | 'scale-in' | 'stable';
}

// === MAIN COMPONENT ===

const MissionControlCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('mission-control');
  const [realTimeMetrics, setRealTimeMetrics] = useState<Record<string, RealTimeMetric[]>>({});
  const [dataQuality, setDataQuality] = useState<DataQualityMetric[]>([]);
  const [models, setModels] = useState<ModelServingMetric[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [vendorCosts, setVendorCosts] = useState<VendorCost[]>([]);
  const [infrastructure, setInfrastructure] = useState<InfrastructureService[]>([]);
  const [pipelineTasks, setPipelineTasks] = useState<PipelineTask[]>([]);
  const [autoScaling, setAutoScaling] = useState<AutoScalingMetric[]>([]);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [dataFreshness, setDataFreshness] = useState(0);
  const [eventStream, setEventStream] = useState<Array<{ timestamp: string; type: string; offset: number }>>([]);
  const [isLive, setIsLive] = useState(true);

  // === REAL-TIME EVENT STREAM SIMULATION ===
  useEffect(() => {
    if (!isLive) return;

    const eventTypes = ['job_posted', 'payment_processed', 'contractor_match', 'msg_sent', 'quote_accepted', 'review_submitted'];
    
    const interval = setInterval(() => {
      // Simulate Kafka-like event stream
      const newEvent = {
        timestamp: new Date().toISOString().slice(11, 23),
        type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
        offset: Math.floor(Math.random() * 1e9),
      };

      setEventStream((prev) => [newEvent, ...prev].slice(0, 50));

      // Update real-time metrics
      setRealTimeMetrics((prev) => ({
        ...prev,
        eventThroughput: [
          ...(prev.eventThroughput || []),
          {
            timestamp: new Date().toISOString(),
            value: Math.floor(Math.random() * 50) + 20,
          },
        ].slice(-100),
      }));

      setLastUpdate(new Date());
      setDataFreshness(Math.floor(Math.random() * 30));
    }, 2000);

    return () => clearInterval(interval);
  }, [isLive]);

  // === COMPREHENSIVE DATA PIPELINE SIMULATION ===
  useEffect(() => {
    // Simulate data warehouse tables
    const tables = [
      { table: 'fact_jobs', lastUpdated: subHours(new Date(), 1), rowCount: 2_847_392 },
      { table: 'dim_contractors', lastUpdated: subHours(new Date(), 2), rowCount: 45_834 },
      { table: 'fact_payments', lastUpdated: subMinutes(new Date(), 15), rowCount: 1_923_847 },
      { table: 'ml_predictions', lastUpdated: subMinutes(new Date(), 5), rowCount: 4_284_192 },
    ];

    setDataQuality(
      tables.map((t) => ({
        table: t.table,
        freshness: (new Date().getTime() - t.lastUpdated.getTime()) / 1000 / 60,
        completeness: 98.7 - Math.random() * 2,
        accuracy: 99.2 - Math.random() * 1.5,
        rowCount: t.rowCount,
        slaBreach: Math.random() < 0.05,
        lastError: Math.random() < 0.1 ? 'Null value in contractor_id' : undefined,
      }))
    );

    // Simulate ML model serving
    setModels([
      {
        modelName: 'job_scope_v3.4',
        version: 'v3.4.12',
        latencyP99: 284,
        latencyP50: 142,
        throughput: 847,
        errorRate: 0.003,
        driftScore: 0.08,
        auroc: 0.947,
        featureImportance: {
          job_description_length: 0.34,
          contractor_rating: 0.28,
          price_range: 0.18,
          location_density: 0.12,
          seasonality: 0.08,
        },
        lastDeployed: subDays(new Date(), 3).toISOString(),
      },
      {
        modelName: 'contractor_match_v2.8',
        version: 'v2.8.7',
        latencyP99: 421,
        latencyP50: 203,
        throughput: 1_234,
        errorRate: 0.001,
        driftScore: 0.05,
        auroc: 0.915,
        featureImportance: {
          skill_overlap: 0.42,
          distance: 0.31,
          availability: 0.15,
          price_alignment: 0.08,
          historical_success: 0.04,
        },
        lastDeployed: subDays(new Date(), 7).toISOString(),
      },
    ]);

    // Simulate infrastructure health
    setInfrastructure([
      { service: 'api-gateway', cpu: 72, mem: 68, latency: 23, errors: 0, status: 'healthy' },
      { service: 'payments-service', cpu: 81, mem: 74, latency: 45, errors: 2, status: 'degraded' },
      { service: 'ml-serving', cpu: 94, mem: 89, latency: 187, errors: 0, status: 'degraded' },
      { service: 'web-sockets', cpu: 56, mem: 61, latency: 12, errors: 0, status: 'healthy' },
    ]);

    // Simulate active incidents
    setIncidents([
      {
        id: 'INC-2847',
        severity: 'P1',
        title: 'Payment webhook latency degraded',
        service: 'payments-service',
        startedAt: subMinutes(new Date(), 23).toISOString(),
        acknowledged: true,
        resolved: false,
        mttr: 23,
        affectedUsers: 1247,
        revenueImpact: 3400,
      },
      {
        id: 'INC-2846',
        severity: 'P2',
        title: 'ML model drift threshold exceeded',
        service: 'ml-serving',
        startedAt: subHours(new Date(), 2).toISOString(),
        acknowledged: true,
        resolved: false,
        mttr: 142,
      },
    ]);

    // Simulate feature flags with A/B test results
    setFeatureFlags([
      {
        name: 'instant_payout_v2',
        status: 'ramping',
        rollout: 35,
        targetCohort: 'contractors_pro_tier',
        metrics: {
          control: { conversion: 0.22, revenue: 4.2 },
          treatment: { conversion: 0.28, revenue: 4.8 },
          significance: 0.97,
        },
      },
      {
        name: 'quote_builder_redesign',
        status: 'active',
        rollout: 100,
        targetCohort: 'all_contractors',
        metrics: {
          control: { conversion: 0.65, revenue: 2500 },
          treatment: { conversion: 0.71, revenue: 2650 },
          significance: 0.99,
        },
      },
    ]);

    // Simulate security events
    setSecurityEvents([
      {
        timestamp: subMinutes(new Date(), 8).toISOString(),
        type: 'suspicious_payment',
        ip: '103.142.140.45',
        userId: 'usr_28492',
        riskScore: 0.87,
        mitigated: true,
      },
      {
        timestamp: subHours(new Date(), 1).toISOString(),
        type: 'login_failure',
        ip: '185.220.101.47',
        riskScore: 0.92,
        mitigated: false,
      },
    ]);

    // Simulate vendor costs
    setVendorCosts([
      {
        vendor: 'AWS',
        service: 'EC2/ECS/RDS',
        monthlyCost: 28400,
        trend: 12.4,
        optimizationOpportunity: 3400,
        slaCompliance: 99.8,
      },
      {
        vendor: 'OpenAI',
        service: 'GPT-4 API',
        monthlyCost: 19200,
        trend: 28.7,
        optimizationOpportunity: 2100,
        slaCompliance: 99.2,
      },
      {
        vendor: 'Stripe',
        service: 'Payment Processing',
        monthlyCost: 15800,
        trend: 18.3,
        optimizationOpportunity: 0,
        slaCompliance: 100,
      },
      {
        vendor: 'Datadog',
        service: 'Monitoring',
        monthlyCost: 8900,
        trend: 8.4,
        optimizationOpportunity: 1200,
        slaCompliance: 99.9,
      },
      {
        vendor: 'Snowflake',
        service: 'Data Warehouse',
        monthlyCost: 12400,
        trend: 22.1,
        optimizationOpportunity: 2800,
        slaCompliance: 99.5,
      },
    ]);

    // Simulate pipeline tasks
    setPipelineTasks([
      { task: 'extract_events', status: 'success', duration: '4m' },
      { task: 'transform_jobs', status: 'success', duration: '8m' },
      { task: 'enrich_contractors', status: 'running', duration: '12m' },
      { task: 'train_models', status: 'pending', duration: '-' },
    ]);

    // Simulate auto-scaling metrics
    setAutoScaling([
      { metric: 'CPU Utilization', value: 78, threshold: 80, action: 'stable' },
      { metric: 'Queue Depth', value: 1247, threshold: 1000, action: 'scale-out' },
      { metric: 'DB Connections', value: 892, threshold: 1000, action: 'stable' },
    ]);
  }, []);

  // Generate Monte Carlo projection data
  const monteCarloData = useMemo(() => {
    const days = 90;
    const base = 50000;
    const volatility = 0.08;
    const drift = 0.003;

    const generateProjection = (percentile: number) => {
      return Array.from({ length: days }, (_, i) => {
        const random = Array.from({ length: 1000 }, () =>
          Math.exp((drift - (volatility * volatility) / 2) * (i / 365) + volatility * Math.sqrt(i / 365) * (Math.random() - 0.5))
        ).sort((a, b) => a - b);

        return {
          day: i,
          value: base * random[Math.floor(percentile * 1000)] * (1 + drift * i),
        };
      });
    };

    return {
      p10: generateProjection(0.1),
      p50: generateProjection(0.5),
      p90: generateProjection(0.9),
    };
  }, []);

  const activeIncidents = incidents.filter((i) => !i.resolved).length;
  const uptime = 99.94;
  const eventRate = realTimeMetrics.eventThroughput?.slice(-1)[0]?.value || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 font-mono">
      {/* TOP BAR - Mission Control Style */}
      <div className="flex justify-between items-center bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-4 mb-4 shadow-xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            {isLive ? (
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            ) : (
              <div className="w-3 h-3 bg-slate-500 rounded-full" />
            )}
            <span className={isLive ? 'text-red-400 font-semibold' : 'text-slate-400'}>LIVE</span>
          </div>
          {activeIncidents > 0 && (
            <div className="flex items-center gap-2 text-yellow-400">
              <Warning className="w-4 h-4" weight="fill" />
              <span>{activeIncidents} ACTIVE INCIDENTS</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle className="w-4 h-4" weight="fill" />
            <span>{uptime}% Uptime (24h)</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>
              Data Freshness:{' '}
              <span className={dataFreshness < 60 ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>
                {dataFreshness}s
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ChartBar className="w-4 h-4 text-blue-400" />
            <span>
              Event Rate: <span className="text-purple-400 font-semibold">{eventRate}/sec</span>
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsLive(!isLive)} className="bg-slate-800 border-slate-600">
            {isLive ? 'Pause' : 'Resume'}
          </Button>
          <EnhancedExport data={[]} filename="mission-control-export" formats={['csv', 'json']} />
        </div>
      </div>

      {/* MAIN GRID - Mission Control Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* PANEL 1: Real-Time Event Stream */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ChartBar className="w-4 h-4 text-cyan-400" weight="duotone" />
              Event Stream (Kafka)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 overflow-y-auto space-y-1 font-mono text-xs">
              {eventStream.length === 0 ? (
                <div className="text-slate-500 text-center py-8">Waiting for events...</div>
              ) : (
                eventStream.map((event, i) => (
                  <div key={i} className="flex justify-between hover:bg-slate-700/50 p-2 rounded transition-colors">
                    <span className="text-cyan-400">{event.timestamp}</span>
                    <span className="text-yellow-400">{event.type}</span>
                    <span className="text-green-400">offset={event.offset}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 2: Infrastructure Health */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ServerIcon className="w-4 h-4 text-blue-400" weight="duotone" />
              Infrastructure (ECS/K8s)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {infrastructure.map((s) => (
                <div key={s.service} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm">{s.service}</span>
                    <Badge
                      className={
                        s.status === 'healthy'
                          ? 'bg-green-500'
                          : s.status === 'degraded'
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }
                    >
                      {s.errors > 0 ? `⚠️ ${s.errors} errs` : '● HEALTHY'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      CPU:{' '}
                      <span className={s.cpu > 90 ? 'text-red-400 font-semibold' : 'text-green-400'}>{s.cpu}%</span>
                    </div>
                    <div>
                      MEM:{' '}
                      <span className={s.mem > 85 ? 'text-red-400 font-semibold' : 'text-green-400'}>{s.mem}%</span>
                    </div>
                    <div>
                      lat:{' '}
                      <span className={s.latency > 100 ? 'text-yellow-400 font-semibold' : 'text-green-400'}>{s.latency}ms</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 3: Active Incidents */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Warning className="w-4 h-4 text-red-400" weight="duotone" />
              Incidents (PagerDuty)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {incidents.length === 0 ? (
                <div className="text-slate-500 text-center py-8">No active incidents</div>
              ) : (
                incidents.map((inc) => (
                  <div key={inc.id} className="bg-slate-900/50 p-3 rounded-lg border-l-4 border-red-500">
                    <div className="flex justify-between items-center mb-1">
                      <Badge className={inc.severity === 'P1' ? 'bg-red-600' : inc.severity === 'P2' ? 'bg-yellow-600' : 'bg-orange-600'}>
                        {inc.severity}
                      </Badge>
                      <span className="text-yellow-400 text-xs">{inc.mttr}m</span>
                    </div>
                    <div className="text-sm text-slate-300 mb-1">{inc.title}</div>
                    {inc.affectedUsers && (
                      <div className="text-xs text-slate-500">
                        {inc.affectedUsers.toLocaleString()} users · ${inc.revenueImpact} revenue
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 4: Data Quality SLA */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-400" weight="duotone" />
              Data Quality (Snowflake)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dataQuality.map((dq) => (
                <div key={dq.table} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300 text-sm font-mono">{dq.table}</span>
                    <Badge className={dq.slaBreach ? 'bg-red-500' : 'bg-green-500'}>
                      {dq.slaBreach ? 'SLA BREACH' : 'OK'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      fresh:{' '}
                      <span className={dq.freshness > 60 ? 'text-red-400' : 'text-green-400'}>{Math.floor(dq.freshness)}m</span>
                    </div>
                    <div>
                      comp: <span className="text-blue-400">{dq.completeness.toFixed(1)}%</span>
                    </div>
                    <div>
                      rows: <span className="text-purple-400">{(dq.rowCount / 1e6).toFixed(1)}M</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 5: ML Model Serving */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Lightning className="w-4 h-4 text-yellow-400" weight="duotone" />
              ML Serving (SageMaker)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {models.map((model) => (
                <div key={model.modelName} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300 text-sm font-mono">{model.modelName}</span>
                    <span className="text-slate-500 text-xs">{model.version}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      p99:{' '}
                      <span className={model.latencyP99 > 500 ? 'text-red-400' : 'text-green-400'}>{model.latencyP99}ms</span>
                    </div>
                    <div>
                      drift:{' '}
                      <span className={model.driftScore > 0.1 ? 'text-yellow-400' : 'text-green-400'}>{model.driftScore}</span>
                    </div>
                    <div>
                      tput: <span className="text-blue-400">{model.throughput}/s</span>
                    </div>
                    <div>
                      auroc: <span className="text-purple-400">{model.auroc}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 6: A/B Tests */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <BarChartIcon className="w-4 h-4 text-green-400" weight="duotone" />
              Experiments (Statsig)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {featureFlags.map((flag) => (
                <div key={flag.name} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300 text-sm font-mono">{flag.name}</span>
                    <Badge
                      className={
                        flag.status === 'active' ? 'bg-green-500' : flag.status === 'ramping' ? 'bg-yellow-500' : 'bg-slate-500'
                      }
                    >
                      {flag.status} ({flag.rollout}%)
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-400">
                    Δ conversion:{' '}
                    <span className="text-green-400 font-semibold">
                      +{((flag.metrics.treatment.conversion - flag.metrics.control.conversion) * 100).toFixed(1)}%
                    </span>{' '}
                    | p={flag.metrics.significance}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 7: Security SOC */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-red-400" weight="duotone" />
              Security (SOC2)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {securityEvents.length === 0 ? (
                <div className="text-slate-500 text-center py-8">No security events</div>
              ) : (
                securityEvents.slice(0, 5).map((event, i) => (
                  <div key={i} className="bg-slate-900/50 p-3 rounded-lg border-l-4 border-red-500">
                    <div className="flex justify-between items-center mb-1">
                      <Badge className="bg-red-600 text-xs">{event.type}</Badge>
                      <Badge className={event.mitigated ? 'bg-green-500' : 'bg-yellow-500'}>
                        {event.mitigated ? 'MITIGATED' : 'ACTIVE'}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-400">
                      {event.ip} | risk: <span className="font-semibold">{event.riskScore}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 8: Cost Optimization */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CurrencyDollar className="w-4 h-4 text-green-400" weight="duotone" />
              Cost (FinOps)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {vendorCosts.map((vc) => (
                <div key={vc.vendor} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300 text-sm font-semibold">{vc.vendor}</span>
                    <span className="text-red-400 font-semibold">${(vc.monthlyCost / 1000).toFixed(1)}K</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      trend:{' '}
                      <span className={vc.trend > 20 ? 'text-red-400' : 'text-yellow-400'}>+{vc.trend}%</span>
                    </div>
                    <div>
                      save: <span className="text-green-400 font-semibold">${vc.optimizationOpportunity}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 9: Forecasting (Monte Carlo) - Full Width */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendUp className="w-4 h-4 text-blue-400" weight="duotone" />
              Monte Carlo Forecast (90 days)
            </CardTitle>
            <CardDescription className="text-slate-400">Probabilistic revenue projections</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="day" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  data={monteCarloData.p10}
                  stroke="#ef4444"
                  strokeWidth={2}
                  strokeOpacity={0.5}
                  dot={false}
                  name="p10 (Pessimistic)"
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  data={monteCarloData.p50}
                  stroke="#fbbf24"
                  strokeWidth={3}
                  dot={false}
                  name="p50 (Expected)"
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  data={monteCarloData.p90}
                  stroke="#22c55e"
                  strokeWidth={2}
                  strokeOpacity={0.5}
                  dot={false}
                  name="p90 (Optimistic)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* PANEL 10: Data Pipeline DAG */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Code className="w-4 h-4 text-cyan-400" weight="duotone" />
              Pipeline (Airflow)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pipelineTasks.map((task) => (
                <div key={task.task} className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-3 h-3 rounded-full',
                      task.status === 'success' && 'bg-green-400',
                      task.status === 'running' && 'bg-yellow-400 animate-pulse',
                      task.status === 'failed' && 'bg-red-400',
                      task.status === 'pending' && 'bg-slate-500'
                    )}
                  />
                  <span className="text-slate-300 text-sm font-mono flex-1">{task.task}</span>
                  <span className="text-slate-500 text-xs">{task.duration}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PANEL 11: Capacity Planning */}
        <Card className="bg-slate-800/50 border-slate-700 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-400" weight="duotone" />
              Auto-scaling
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {autoScaling.map((item) => (
                <div key={item.metric} className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300 text-sm">{item.metric}</span>
                    <Badge
                      className={
                        item.action === 'scale-out'
                          ? 'bg-red-500'
                          : item.action === 'scale-in'
                            ? 'bg-blue-500'
                            : 'bg-green-500'
                      }
                    >
                      {item.action === 'scale-out' ? '⬆️ SCALE OUT' : item.action === 'scale-in' ? '⬇️ SCALE IN' : '➡️ STABLE'}
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className={cn(
                        'h-2 rounded-full transition-all',
                        item.value > item.threshold * 0.9 ? 'bg-red-400' : 'bg-green-400'
                      )}
                      style={{ width: `${Math.min(100, (item.value / item.threshold) * 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {item.value} / {item.threshold}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* BOTTOM STATUS BAR */}
      <div className="mt-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-3 flex justify-between items-center text-xs text-slate-400">
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" weight="fill" />
            <span>
              System: <span className="text-green-400 font-semibold">OPERATIONAL</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            <span>
              Data:{' '}
              <span className={dataFreshness < 60 ? 'text-green-400 font-semibold' : 'text-yellow-400 font-semibold'}>
                {dataFreshness}s lag
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Lightning className="w-4 h-4 text-yellow-400" weight="fill" />
            <span>
              Models: <span className="text-green-400 font-semibold">SERVING</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-red-400" weight="fill" />
            <span>
              Security: <span className="text-yellow-400 font-semibold">{securityEvents.length} EVENTS</span>
            </span>
          </div>
        </div>
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <CurrencyDollar className="w-4 h-4 text-green-400" />
            <span>
              Total Cost: <span className="text-green-400 font-semibold">
                ${(vendorCosts.reduce((sum, v) => sum + v.monthlyCost, 0) / 1000).toFixed(0)}K/mo
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ChartBar className="w-4 h-4 text-purple-400" />
            <span>
              Events: <span className="text-purple-400 font-semibold">{eventRate}/s</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MissionControlCenter;

