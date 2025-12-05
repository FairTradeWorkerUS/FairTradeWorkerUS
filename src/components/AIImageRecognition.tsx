import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Image } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AIImageRecognition() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-primary" weight="duotone" />
          Image Recognition
          <Badge variant="secondary">AI Vision</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="recognition">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="recognition">Recognition</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="classification">Classification</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="recognition" className="mt-4">
            <p className="text-muted-foreground">AI-powered image recognition and analysis</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
