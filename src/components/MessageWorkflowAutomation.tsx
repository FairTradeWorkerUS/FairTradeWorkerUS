import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FlowArrow } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MessageWorkflowAutomation() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlowArrow className="w-5 h-5 text-primary" weight="duotone" />
          Message Workflow Automation
          <Badge variant="secondary">12 workflows</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="workflows">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
            <TabsTrigger value="triggers">Triggers</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
          </TabsList>
          <TabsContent value="workflows" className="mt-4">
            <p className="text-muted-foreground">Automated message workflows and sequences</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

