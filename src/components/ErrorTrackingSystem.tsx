import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Warning, Shield } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ErrorTrackingSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Warning className="w-5 h-5 text-primary" weight="duotone" />
          Error Tracking System
          <Badge variant="secondary">0 errors</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="errors">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="errors">Errors</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          <TabsContent value="errors" className="mt-4">
            <p className="text-muted-foreground">Error tracking and monitoring system</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

