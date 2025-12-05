import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Monitor, Activity } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIMonitoringSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Monitor className="w-5 h-5 text-primary" weight="duotone" />
          API Monitoring System
          <Badge variant="default">99.9% uptime</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="monitoring">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="health">Health</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
          </TabsList>
          <TabsContent value="monitoring" className="mt-4">
            <p className="text-muted-foreground">Real-time API monitoring and health checks</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

