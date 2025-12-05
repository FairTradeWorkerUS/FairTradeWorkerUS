import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rocket, Target } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function GrowthStrategyPlanner() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="w-5 h-5 text-primary" weight="duotone" />
          Growth Strategy Planner
          <Badge variant="secondary">Strategy</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="strategy">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="strategy">Strategy</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="tactics">Tactics</TabsTrigger>
            <TabsTrigger value="tracking">Tracking</TabsTrigger>
          </TabsList>
          <TabsContent value="strategy" className="mt-4">
            <p className="text-muted-foreground">Growth strategy planning and execution</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

