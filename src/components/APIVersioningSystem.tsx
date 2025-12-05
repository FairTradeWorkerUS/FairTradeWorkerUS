import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitBranch, Code } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIVersioningSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-primary" weight="duotone" />
          API Versioning System
          <Badge variant="secondary">v1.0</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="versioning">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="versioning">Versions</TabsTrigger>
            <TabsTrigger value="deprecation">Deprecation</TabsTrigger>
            <TabsTrigger value="migration">Migration</TabsTrigger>
            <TabsTrigger value="changelog">Changelog</TabsTrigger>
          </TabsList>
          <TabsContent value="versioning" className="mt-4">
            <p className="text-muted-foreground">API versioning and deprecation management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
