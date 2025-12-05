import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CurrencyDollar } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ContractorRevenueAnalytics() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Contractor Revenue Analytics
          <Badge variant="secondary">Revenue</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="revenue">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="revenue" className="mt-4">
            <p className="text-muted-foreground">Contractor revenue analytics and forecasting</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
