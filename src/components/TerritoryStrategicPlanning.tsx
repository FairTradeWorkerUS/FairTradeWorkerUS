import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, Strategy } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TerritoryStrategicPlanning() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Strategy className="w-5 h-5 text-primary" weight="duotone" />
          Territory Strategic Planning
          <Badge variant="secondary">Strategy</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="planning">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="planning">Planning</TabsTrigger>
            <TabsTrigger value="strategy">Strategy</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="execution">Execution</TabsTrigger>
          </TabsList>
          <TabsContent value="planning" className="mt-4">
            <p className="text-muted-foreground">Territory strategic planning and execution</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
