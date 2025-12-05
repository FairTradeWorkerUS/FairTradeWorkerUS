import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CurrencyDollar, Brain } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function JobPricingIntelligence() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
          Job Pricing Intelligence
          <Badge variant="secondary">Pricing</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="pricing">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="pricing" className="mt-4">
            <p className="text-muted-foreground">AI-powered pricing intelligence and optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

