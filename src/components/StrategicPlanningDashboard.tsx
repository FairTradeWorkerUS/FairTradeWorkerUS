import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, Strategy } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function StrategicPlanningDashboard() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Strategy className="w-5 h-5 text-primary" weight="duotone" />
          Strategic Planning Dashboard
          <Badge variant="secondary">Strategy</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="strategy">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="strategy">Strategy</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
            <TabsTrigger value="execution">Execution</TabsTrigger>
          </TabsList>
          <TabsContent value="strategy" className="mt-4">
            <p className="text-muted-foreground">Strategic planning and goal management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

