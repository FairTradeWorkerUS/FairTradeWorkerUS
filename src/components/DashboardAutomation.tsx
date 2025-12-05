import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Robot, Clock } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DashboardAutomation() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Robot className="w-5 h-5 text-primary" weight="duotone" />
          Dashboard Automation
          <Badge variant="secondary">Automation</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="automation">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="automation">Automation</TabsTrigger>
            <TabsTrigger value="schedules">Schedules</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="triggers">Triggers</TabsTrigger>
          </TabsList>
          <TabsContent value="automation" className="mt-4">
            <p className="text-muted-foreground">Automated dashboard reports and scheduling</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
