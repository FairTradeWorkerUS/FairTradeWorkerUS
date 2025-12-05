import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, TrendingUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserRetentionOptimizer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" weight="duotone" />
          User Retention Optimizer
          <Badge variant="default">85% retention</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="retention">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="retention">Retention</TabsTrigger>
            <TabsTrigger value="churn">Churn</TabsTrigger>
            <TabsTrigger value="strategies">Strategies</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          </TabsList>
          <TabsContent value="retention" className="mt-4">
            <p className="text-muted-foreground">Optimize user retention strategies</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

