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
        <Tabs defaultValue="testing">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="testing">Testing</TabsTrigger>
            <TabsTrigger value="suites">Test Suites</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>
          <TabsContent value="testing" className="mt-4">
            <p className="text-muted-foreground">Comprehensive API testing framework and automation</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
