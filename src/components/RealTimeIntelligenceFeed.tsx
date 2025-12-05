import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightning, Activity } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState, useEffect } from 'react';

export function RealTimeIntelligenceFeed() {
  const [feedItems, setFeedItems] = useState([
    { id: '1', type: 'insight', message: 'Revenue increased 15% this week', time: '2 minutes ago' },
    { id: '2', type: 'alert', message: 'High-value job opportunity detected', time: '5 minutes ago' },
    { id: '3', type: 'trend', message: 'Kitchen remodeling demand up 23%', time: '12 minutes ago' }
  ]);

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightning className="w-5 h-5 text-primary" weight="duotone" />
          Real-Time Intelligence Feed
          <Badge variant="default">{feedItems.length} updates</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="feed">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="feed">Feed</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>
          <TabsContent value="feed" className="mt-4 space-y-3">
            {feedItems.map((item) => (
              <div key={item.id} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between">
                  <p className="text-sm">{item.message}</p>
                  <Badge variant="secondary" className="text-xs">{item.time}</Badge>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

