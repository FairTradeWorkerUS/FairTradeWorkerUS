import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, TrendingUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserSatisfactionTracking() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-primary" weight="duotone" />
          User Satisfaction Tracking
          <Badge variant="default">4.6/5.0</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="satisfaction">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="satisfaction">Satisfaction</TabsTrigger>
            <TabsTrigger value="nps">NPS</TabsTrigger>
            <TabsTrigger value="csat">CSAT</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>
          <TabsContent value="satisfaction" className="mt-4">
            <p className="text-muted-foreground">Track user satisfaction metrics</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

