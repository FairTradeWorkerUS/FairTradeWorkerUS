import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Share, Users, Lock, Globe } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export function DashboardSharing() {
  const [sharedDashboards, setSharedDashboards] = useState([
    { id: '1', name: 'Executive Overview', sharedWith: 5, permission: 'view' },
    { id: '2', name: 'Financial Dashboard', sharedWith: 3, permission: 'edit' }
  ]);

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share className="w-5 h-5 text-primary" weight="duotone" />
          Dashboard Sharing
          <Badge variant="secondary">{sharedDashboards.length} shared</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="shared">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="shared">Shared</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="public">Public</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="shared" className="mt-4 space-y-4">
            {sharedDashboards.map((dashboard) => (
              <div key={dashboard.id} className="p-4 rounded-lg bg-background/50 border border-border/50 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{dashboard.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    Shared with {dashboard.sharedWith} {dashboard.sharedWith === 1 ? 'person' : 'people'}
                  </p>
                </div>
                <Badge variant={dashboard.permission === 'edit' ? 'default' : 'secondary'}>
                  {dashboard.permission}
                </Badge>
              </div>
            ))}
            <Button className="w-full">
              <Share className="w-4 h-4 mr-2" />
              Share New Dashboard
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

