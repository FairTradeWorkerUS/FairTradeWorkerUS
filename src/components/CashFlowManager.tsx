import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FlowArrow, CurrencyDollar } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function CashFlowManager() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlowArrow className="w-5 h-5 text-primary" weight="duotone" />
          Cash Flow Manager
          <Badge variant="secondary">Cash Management</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="cashflow">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="planning">Planning</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
          </TabsList>
          <TabsContent value="cashflow" className="mt-4">
            <p className="text-muted-foreground">Cash flow management and forecasting</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

