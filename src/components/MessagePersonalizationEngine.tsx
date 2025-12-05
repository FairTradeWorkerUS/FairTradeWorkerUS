import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, User } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function MessagePersonalizationEngine() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" weight="duotone" />
          Message Personalization Engine
          <Badge variant="secondary">AI-powered</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="personalization">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personalization">Personalization</TabsTrigger>
            <TabsTrigger value="profiles">Profiles</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>
          <TabsContent value="personalization" className="mt-4">
            <p className="text-muted-foreground">AI-powered message personalization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

