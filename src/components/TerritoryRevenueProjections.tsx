import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CurrencyDollar, TrendingUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TerritoryRevenueProjections() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Territory Revenue Projections
          <Badge variant="default">+15% growth</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="projections">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="projections">Projections</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="projections" className="mt-4">
            <p className="text-muted-foreground">Revenue projections for territories</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

