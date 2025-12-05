import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, Gear } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AIModelTrainingInterface() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" weight="duotone" />
          AI Model Training Interface
          <Badge variant="secondary">Training</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="training">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="models">Models</TabsTrigger>
            <TabsTrigger value="datasets">Datasets</TabsTrigger>
            <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
          </TabsList>
          <TabsContent value="training" className="mt-4">
            <p className="text-muted-foreground">AI model training and management interface</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

