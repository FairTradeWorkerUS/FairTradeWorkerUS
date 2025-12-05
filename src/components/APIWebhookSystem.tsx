import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Webhooks, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIWebhookSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Webhooks className="w-5 h-5 text-primary" weight="duotone" />
          API Webhook System
          <Badge variant="secondary">24 webhooks</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="webhooks">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="webhooks" className="mt-4">
            <p className="text-muted-foreground">Webhook management and event system</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

