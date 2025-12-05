import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightning, Gauge } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function PerformanceOptimizer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightning className="w-5 h-5 text-primary" weight="duotone" />
          Performance Optimizer
          <Badge variant="default">99.9% uptime</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="optimization">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="bottlenecks">Bottlenecks</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>
          <TabsContent value="optimization" className="mt-4">
            <p className="text-muted-foreground">Performance optimization and monitoring</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

