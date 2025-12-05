import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BusinessContinuityPlanner() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" weight="duotone" />
          Business Continuity Planner
          <Badge variant="secondary">Continuity</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="planning">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="planning">Planning</TabsTrigger>
            <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
            <TabsTrigger value="recovery">Recovery</TabsTrigger>
            <TabsTrigger value="testing">Testing</TabsTrigger>
          </TabsList>
          <TabsContent value="planning" className="mt-4">
            <p className="text-muted-foreground">Business continuity planning and disaster recovery</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

