import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, TrendUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BudgetOptimizer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Budget Optimizer
          <Badge variant="secondary">Optimization</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="optimization">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
            <TabsTrigger value="allocation">Allocation</TabsTrigger>
            <TabsTrigger value="tracking">Tracking</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="optimization" className="mt-4">
            <p className="text-muted-foreground">Budget optimization and allocation management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

