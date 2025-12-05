import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Share, Users } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DashboardSharing() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share className="w-5 h-5 text-primary" weight="duotone" />
          Dashboard Sharing
          <Badge variant="secondary">Sharing</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="sharing">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="sharing">Sharing</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="links">Links</TabsTrigger>
            <TabsTrigger value="collaboration">Collaboration</TabsTrigger>
          </TabsList>
          <TabsContent value="sharing" className="mt-4">
            <p className="text-muted-foreground">Share and collaborate on dashboards</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
