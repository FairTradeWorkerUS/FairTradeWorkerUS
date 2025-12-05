import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plug, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MessageIntegrationHub() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plug className="w-5 h-5 text-primary" weight="duotone" />
          Message Integration Hub
          <Badge variant="secondary">12 integrations</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="integrations">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
            <TabsTrigger value="api">API</TabsTrigger>
          </TabsList>
          <TabsContent value="integrations" className="mt-4">
            <p className="text-muted-foreground">Connect messaging with external services</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

