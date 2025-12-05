import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowsClockwise, Brain } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TransferLearningPlatform() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowsClockwise className="w-5 h-5 text-primary" weight="duotone" />
          Transfer Learning Platform
          <Badge variant="secondary">Transfer AI</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="platform">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="platform">Platform</TabsTrigger>
            <TabsTrigger value="models">Models</TabsTrigger>
            <TabsTrigger value="transfer">Transfer</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>
          <TabsContent value="platform" className="mt-4">
            <p className="text-muted-foreground">Transfer learning platform for model adaptation</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

