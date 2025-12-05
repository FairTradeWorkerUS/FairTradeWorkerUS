import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Code, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function CodeQualityMonitor() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="w-5 h-5 text-primary" weight="duotone" />
          Code Quality Monitor
          <Badge variant="default">A+ quality</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="quality">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="quality">Quality</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="issues">Issues</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>
          <TabsContent value="quality" className="mt-4">
            <p className="text-muted-foreground">Code quality monitoring and improvement</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

