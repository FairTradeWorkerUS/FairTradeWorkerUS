import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapTrifold, Route } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserJourneyAnalytics() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapTrifold className="w-5 h-5 text-primary" weight="duotone" />
          User Journey Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="journey">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="journey">Journey</TabsTrigger>
            <TabsTrigger value="paths">Paths</TabsTrigger>
            <TabsTrigger value="funnels">Funnels</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="journey" className="mt-4">
            <p className="text-muted-foreground">Analyze user journeys and paths</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

