import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Code, Network } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIGraphQLInterface() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="w-5 h-5 text-primary" weight="duotone" />
          GraphQL Interface
          <Badge variant="secondary">GraphQL</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="graphql">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="graphql">GraphQL</TabsTrigger>
            <TabsTrigger value="schema">Schema</TabsTrigger>
            <TabsTrigger value="queries">Queries</TabsTrigger>
            <TabsTrigger value="explorer">Explorer</TabsTrigger>
          </TabsList>
          <TabsContent value="graphql" className="mt-4">
            <p className="text-muted-foreground">GraphQL API interface and query explorer</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
