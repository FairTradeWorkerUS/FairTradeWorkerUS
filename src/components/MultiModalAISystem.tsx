import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Camera, Microphone, FileText, Brain } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MultiModalAISystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" weight="duotone" />
          Multi-Modal AI System
          <Badge variant="secondary">Multi-Modal</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="modalities">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="modalities">Modalities</TabsTrigger>
            <TabsTrigger value="fusion">Fusion</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="modalities" className="mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Camera className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm font-semibold">Vision</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <Microphone className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm font-semibold">Audio</p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                <FileText className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm font-semibold">Text</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

