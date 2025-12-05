import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChatCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MessageAnalyticsDashboard() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChatCircle className="w-5 h-5 text-primary" weight="duotone" />
          M e s s a g e A n a l y t i c s D a s h b o a r d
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
            <p className="text-muted-foreground">M e s s a g e A n a l y t i c s D a s h b o a r d functionality</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}