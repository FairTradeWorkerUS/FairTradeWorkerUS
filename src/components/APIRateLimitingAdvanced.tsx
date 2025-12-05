import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gauge, Shield } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIRateLimitingAdvanced() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary" weight="duotone" />
          Advanced Rate Limiting
          <Badge variant="default">1000 req/min</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="limits">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="limits">Limits</TabsTrigger>
            <TabsTrigger value="policies">Policies</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="limits" className="mt-4">
            <p className="text-muted-foreground">Advanced rate limiting and throttling</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

