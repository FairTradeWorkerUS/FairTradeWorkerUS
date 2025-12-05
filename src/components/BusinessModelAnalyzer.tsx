import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building, ChartPie } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BusinessModelAnalyzer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="w-5 h-5 text-primary" weight="duotone" />
          Business Model Analyzer
          <Badge variant="secondary">Model Analysis</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="model">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="model">Model</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
          </TabsList>
          <TabsContent value="model" className="mt-4">
            <p className="text-muted-foreground">Business model analysis and optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

