import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function StrategicInitiativeTracker() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Strategic Initiative Tracker
          <Badge variant="secondary">Tracking</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="initiatives">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="initiatives">Initiatives</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="milestones">Milestones</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="initiatives" className="mt-4">
            <p className="text-muted-foreground">Strategic initiative tracking and management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

