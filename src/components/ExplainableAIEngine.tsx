import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Brain } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ExplainableAIEngine() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-primary" weight="duotone" />
          Explainable AI Engine
          <Badge variant="secondary">XAI</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="explanations">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="explanations">Explanations</TabsTrigger>
            <TabsTrigger value="interpretability">Interpretability</TabsTrigger>
            <TabsTrigger value="transparency">Transparency</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="explanations" className="mt-4">
            <p className="text-muted-foreground">Explainable AI for transparent decision-making</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

