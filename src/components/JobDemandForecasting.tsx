import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EyeSlash, TrendUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function JobDemandForecasting() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <EyeSlash className="w-5 h-5 text-primary" weight="duotone" />
          Job Demand Forecasting
          <Badge variant="secondary">Forecasting</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="forecasting">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
            <TabsTrigger value="demand">Demand</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
            <TabsTrigger value="planning">Planning</TabsTrigger>
          </TabsList>
          <TabsContent value="forecasting" className="mt-4">
            <p className="text-muted-foreground">AI-powered job demand forecasting and predictions</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

