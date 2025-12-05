import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowsClockwise, Target } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ResourceAllocationOptimizer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowsClockwise className="w-5 h-5 text-primary" weight="duotone" />
          Resource Allocation Optimizer
          <Badge variant="secondary">Optimization</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="allocation">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="allocation">Allocation</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
            <TabsTrigger value="tracking">Tracking</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="allocation" className="mt-4">
            <p className="text-muted-foreground">Resource allocation and optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

