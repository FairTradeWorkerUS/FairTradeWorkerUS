import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Gauge } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIRateLimitingAdvanced() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" weight="duotone" />
          Advanced Rate Limiting
          <Badge variant="default">99.9% uptime</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="ratelimiting">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="ratelimiting">Rate Limits</TabsTrigger>
            <TabsTrigger value="policies">Policies</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>
          <TabsContent value="ratelimiting" className="mt-4">
            <p className="text-muted-foreground">Advanced API rate limiting and throttling</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
