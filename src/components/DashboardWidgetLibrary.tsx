import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GridFour, Package } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DashboardWidgetLibrary() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" weight="duotone" />
          Dashboard Widget Library
          <Badge variant="secondary">100+ widgets</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="library">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="library">Library</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="previews">Previews</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          <TabsContent value="library" className="mt-4">
            <p className="text-muted-foreground">Comprehensive library of dashboard widgets</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
