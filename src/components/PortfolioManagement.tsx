import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, ChartLine } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function PortfolioManagement() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" weight="duotone" />
          Portfolio Management
          <Badge variant="secondary">Portfolio</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="portfolio">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="portfolio" className="mt-4">
            <p className="text-muted-foreground">Portfolio management and optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

