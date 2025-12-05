import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Translate } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserLocalizationSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" weight="duotone" />
          Localization System
          <Badge variant="secondary">12 languages</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="languages">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="languages">Languages</TabsTrigger>
            <TabsTrigger value="translations">Translations</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="languages" className="mt-4">
            <p className="text-muted-foreground">Multi-language support and localization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

