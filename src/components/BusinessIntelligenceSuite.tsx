import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartBar, TrendUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BusinessIntelligenceSuite() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
          Business Intelligence Suite
          <Badge variant="secondary">Enterprise BI</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="intelligence">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="intelligence" className="mt-4">
            <p className="text-muted-foreground">Comprehensive business intelligence and analytics platform</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

