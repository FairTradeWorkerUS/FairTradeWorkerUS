import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rocket, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DeploymentAutomation() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="w-5 h-5 text-primary" weight="duotone" />
          Deployment Automation
          <Badge variant="secondary">CI/CD</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="deployment">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="deployment">Deployment</TabsTrigger>
            <TabsTrigger value="pipelines">Pipelines</TabsTrigger>
            <TabsTrigger value="environments">Environments</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="deployment" className="mt-4">
            <p className="text-muted-foreground">Automated deployment and CI/CD pipeline management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

