import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rocket, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserOnboardingOptimizer() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="w-5 h-5 text-primary" weight="duotone" />
          User Onboarding Optimizer
          <Badge variant="default">85% completion</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="onboarding">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
            <TabsTrigger value="steps">Steps</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
          </TabsList>
          <TabsContent value="onboarding" className="mt-4">
            <p className="text-muted-foreground">Optimize user onboarding experience</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

