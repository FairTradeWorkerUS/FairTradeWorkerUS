import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapTrifold } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TerritoryBenchmarkingSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapTrifold className="w-5 h-5 text-primary" weight="duotone" />
          T e r r i t o r y B e n c h m a r k i n g S y s t e m
          <Badge variant="secondary">Category</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="main">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="main">Main</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="main" className="mt-4">
            <p className="text-muted-foreground">T e r r i t o r y B e n c h m a r k i n g S y s t e m functionality</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}