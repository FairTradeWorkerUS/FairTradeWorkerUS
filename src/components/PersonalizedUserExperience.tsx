import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Sparkles } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function PersonalizedUserExperience() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5 text-primary" weight="duotone" />
          Personalized User Experience
          <Badge variant="secondary">AI-powered</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="personalization">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="personalization">Personalization</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="personalization" className="mt-4">
            <p className="text-muted-foreground">Personalized experience based on user behavior</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

