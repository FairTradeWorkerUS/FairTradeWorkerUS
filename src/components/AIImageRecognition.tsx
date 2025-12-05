import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Image, Eye } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AIImageRecognition() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="w-5 h-5 text-primary" weight="duotone" />
          AI Image Recognition
          <Badge variant="secondary">Computer vision</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="recognition">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recognition">Recognition</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="tags">Tags</TabsTrigger>
          </TabsList>
          <TabsContent value="recognition" className="mt-4">
            <p className="text-muted-foreground">AI-powered image recognition and analysis</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

