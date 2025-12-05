import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Monitor, Pulse } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function RealTimeMonitoringDashboard() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Monitor className="w-5 h-5 text-primary" weight="duotone" />
          Real-Time Monitoring Dashboard
          <Badge variant="default">Live</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="monitoring">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>
          <TabsContent value="monitoring" className="mt-4">
            <p className="text-muted-foreground">Real-time platform monitoring and observability</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
