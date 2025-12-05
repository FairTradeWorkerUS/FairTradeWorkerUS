import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gauge, ChartLine } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AIPerformanceMonitoring() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary" weight="duotone" />
          AI Performance Monitoring
          <Badge variant="default">99.9% uptime</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="monitoring">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
          </TabsList>
          <TabsContent value="monitoring" className="mt-4">
            <p className="text-muted-foreground">AI model performance monitoring and optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
