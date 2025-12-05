import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TestTube, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APITestingFramework() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="w-5 h-5 text-primary" weight="duotone" />
          API Testing Framework
          <Badge variant="default">95% coverage</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="tests">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="tests">Tests</TabsTrigger>
            <TabsTrigger value="suites">Test Suites</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="coverage">Coverage</TabsTrigger>
          </TabsList>
          <TabsContent value="tests" className="mt-4">
            <p className="text-muted-foreground">Comprehensive API testing framework</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

