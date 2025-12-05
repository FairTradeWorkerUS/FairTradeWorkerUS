import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator, CurrencyDollar } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ContractorFinancialPlanning() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" weight="duotone" />
          Financial Planning
          <Badge variant="secondary">Planning</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="planning">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="planning">Planning</TabsTrigger>
            <TabsTrigger value="budget">Budget</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
          </TabsList>
          <TabsContent value="planning" className="mt-4">
            <p className="text-muted-foreground">Financial planning and budgeting tools for contractors</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

