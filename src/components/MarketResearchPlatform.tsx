import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MagnifyingGlass, ChartBar } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MarketResearchPlatform() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MagnifyingGlass className="w-5 h-5 text-primary" weight="duotone" />
          Market Research Platform
          <Badge variant="secondary">Research</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="research">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="research">Research</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="research" className="mt-4">
            <p className="text-muted-foreground">Comprehensive market research and analysis platform</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

