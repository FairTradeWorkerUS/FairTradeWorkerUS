import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartPie, TrendingUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TerritoryMarketShareAnalysis() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartPie className="w-5 h-5 text-primary" weight="duotone" />
          Territory Market Share Analysis
          <Badge variant="secondary">25% share</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="share">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="share">Market Share</TabsTrigger>
            <TabsTrigger value="competition">Competition</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>
          <TabsContent value="share" className="mt-4">
            <p className="text-muted-foreground">Market share analysis and competitive positioning</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

