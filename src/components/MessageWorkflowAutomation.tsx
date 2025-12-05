import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FlowArrow, Gear } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MessageWorkflowAutomation() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlowArrow className="w-5 h-5 text-primary" weight="duotone" />
          Message Workflow Automation
          <Badge variant="secondary">Automation</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="workflows">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
            <TabsTrigger value="rules">Rules</TabsTrigger>
            <TabsTrigger value="triggers">Triggers</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>
          <TabsContent value="workflows" className="mt-4">
            <p className="text-muted-foreground">Message workflow automation and rules</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
