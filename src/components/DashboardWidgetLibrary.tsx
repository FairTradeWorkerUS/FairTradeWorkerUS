import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GridFour, Plus } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DashboardWidgetLibrary() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GridFour className="w-5 h-5 text-primary" weight="duotone" />
          Dashboard Widget Library
          <Badge variant="secondary">25+ widgets</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="widgets">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="widgets">Widgets</TabsTrigger>
            <TabsTrigger value="charts">Charts</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          <TabsContent value="widgets" className="mt-4">
            <p className="text-muted-foreground">Browse and add widgets to your dashboard</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

