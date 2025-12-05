import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, ChatCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function AINaturalLanguageProcessing() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" weight="duotone" />
          Natural Language Processing
          <Badge variant="secondary">NLP</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="nlp">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="nlp">NLP</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="extraction">Extraction</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="nlp" className="mt-4">
            <p className="text-muted-foreground">AI-powered natural language processing and text analysis</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
