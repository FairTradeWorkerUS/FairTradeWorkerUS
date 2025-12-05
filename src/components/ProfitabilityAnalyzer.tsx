import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CurrencyDollar, TrendUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ProfitabilityAnalyzer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Profitability Analyzer
          <Badge variant="default">25% margin</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="profitability">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profitability">Profitability</TabsTrigger>
            <TabsTrigger value="margins">Margins</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
          </TabsList>
          <TabsContent value="profitability" className="mt-4">
            <p className="text-muted-foreground">Comprehensive profitability analysis and optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

