import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartBar } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ContractorAnalyticsSuite() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
          Contractor Analytics Suite
          <Badge variant="secondary">Analytics</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="analytics">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
          </TabsList>
          <TabsContent value="analytics" className="mt-4">
            <p className="text-muted-foreground">Comprehensive contractor analytics suite</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
