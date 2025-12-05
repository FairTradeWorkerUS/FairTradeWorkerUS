import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, TrendUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function CompetitiveIntelligence() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-primary" weight="duotone" />
          Competitive Intelligence
          <Badge variant="secondary">Market Intel</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="intelligence">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="positioning">Positioning</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="intelligence" className="mt-4">
            <p className="text-muted-foreground">Competitive intelligence and market positioning</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

