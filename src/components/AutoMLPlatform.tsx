import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Robot, Sparkle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AutoMLPlatform() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Robot className="w-5 h-5 text-primary" weight="duotone" />
          AutoML Platform
          <Badge variant="secondary">Auto-training</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="platform">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="platform">Platform</TabsTrigger>
            <TabsTrigger value="models">Models</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="deployment">Deployment</TabsTrigger>
          </TabsList>
          <TabsContent value="platform" className="mt-4">
            <p className="text-muted-foreground">Automated machine learning platform for model creation</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

