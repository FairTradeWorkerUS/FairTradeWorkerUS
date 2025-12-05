import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Robot, Clock, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

export function DashboardAutomation() {
  const [automations, setAutomations] = useState([
    { id: '1', name: 'Daily Revenue Report', enabled: true, schedule: 'daily', lastRun: '2 hours ago' },
    { id: '2', name: 'Weekly Performance Summary', enabled: true, schedule: 'weekly', lastRun: '3 days ago' },
    { id: '3', name: 'Monthly Executive Report', enabled: false, schedule: 'monthly', lastRun: 'Never' }
  ]);

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Robot className="w-5 h-5 text-primary" weight="duotone" />
          Dashboard Automation
          <Badge variant="secondary">{automations.filter(a => a.enabled).length} active</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="automations">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="automations">Automations</TabsTrigger>
            <TabsTrigger value="schedules">Schedules</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="automations" className="mt-4 space-y-4">
            {automations.map((automation) => (
              <div key={automation.id} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-semibold">{automation.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {automation.schedule} • Last run: {automation.lastRun}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch 
                      checked={automation.enabled}
                      onCheckedChange={(checked) => {
                        setAutomations(prev => prev.map(a => 
                          a.id === automation.id ? { ...a, enabled: checked } : a
                        ));
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

