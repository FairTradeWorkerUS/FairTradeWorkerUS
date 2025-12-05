import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Target } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function JobCompetitiveIntelligence() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" weight="duotone" />
          Job Competitive Intelligence
          <Badge variant="secondary">Intelligence</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="intelligence">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="competition">Competition</TabsTrigger>
            <TabsTrigger value="positioning">Positioning</TabsTrigger>
            <TabsTrigger value="strategy">Strategy</TabsTrigger>
          </TabsList>
          <TabsContent value="intelligence" className="mt-4">
            <p className="text-muted-foreground">Competitive intelligence and market positioning</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

