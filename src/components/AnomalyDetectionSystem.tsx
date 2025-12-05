import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Warning, Shield } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function AnomalyDetectionSystem() {
  const [anomalies, setAnomalies] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnomalies();
  }, []);

  const loadAnomalies = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Simulate anomaly detection
      const detectedAnomalies = [
        { id: '1', type: 'pricing', severity: 'high', description: 'Unusually high job value detected', count: 3 },
        { id: '2', type: 'timeline', severity: 'medium', description: 'Abnormal completion times', count: 7 },
        { id: '3', type: 'pattern', severity: 'low', description: 'Unusual user behavior pattern', count: 2 }
      ];

      setAnomalies({
        total: detectedAnomalies.length,
        high: detectedAnomalies.filter(a => a.severity === 'high').length,
        medium: detectedAnomalies.filter(a => a.severity === 'medium').length,
        low: detectedAnomalies.filter(a => a.severity === 'low').length,
        anomalies: detectedAnomalies
      });
    } catch (error) {
      console.error('Failed to load anomalies:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !anomalies) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Warning className="w-5 h-5 text-primary" weight="duotone" />
          Anomaly Detection System
          <Badge variant="destructive">{anomalies.total} detected</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="anomalies">Anomalies</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-xs text-muted-foreground mb-1">High Severity</p>
                <p className="text-2xl font-bold text-red-600">{anomalies.high}</p>
              </div>
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-xs text-muted-foreground mb-1">Medium</p>
                <p className="text-2xl font-bold text-yellow-600">{anomalies.medium}</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <p className="text-xs text-muted-foreground mb-1">Low</p>
                <p className="text-2xl font-bold text-blue-600">{anomalies.low}</p>
              </div>
            </div>
            <div className="space-y-2">
              {anomalies.anomalies.map((anomaly: any) => (
                <div key={anomaly.id} className="p-3 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{anomaly.description}</p>
                      <p className="text-xs text-muted-foreground">{anomaly.count} occurrences</p>
                    </div>
                    <Badge variant={anomaly.severity === 'high' ? 'destructive' : anomaly.severity === 'medium' ? 'default' : 'secondary'}>
                      {anomaly.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

