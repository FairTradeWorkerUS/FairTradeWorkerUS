import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Warning, Shield } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function JobRiskAssessment() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Warning className="w-5 h-5 text-primary" weight="duotone" />
          Job Risk Assessment
          <Badge variant="secondary">Risk Analysis</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="assessment">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="assessment">Assessment</TabsTrigger>
            <TabsTrigger value="risks">Risks</TabsTrigger>
            <TabsTrigger value="mitigation">Mitigation</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="assessment" className="mt-4">
            <p className="text-muted-foreground">Comprehensive job risk assessment and analysis</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
