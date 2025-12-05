import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Sparkle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DocumentationGenerator() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" weight="duotone" />
          Documentation Generator
          <Badge variant="secondary">Auto-generated</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="generation">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="generation">Generation</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="api">API Docs</TabsTrigger>
            <TabsTrigger value="guides">Guides</TabsTrigger>
          </TabsList>
          <TabsContent value="generation" className="mt-4">
            <p className="text-muted-foreground">Automated documentation generation for all components</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

