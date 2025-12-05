import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Sparkle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIDocumentationGenerator() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" weight="duotone" />
          API Documentation Generator
          <Badge variant="secondary">Auto-generated</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="docs">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="docs">Documentation</TabsTrigger>
            <TabsTrigger value="generator">Generator</TabsTrigger>
            <TabsTrigger value="examples">Examples</TabsTrigger>
          </TabsList>
          <TabsContent value="docs" className="mt-4">
            <p className="text-muted-foreground">Auto-generated API documentation</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

