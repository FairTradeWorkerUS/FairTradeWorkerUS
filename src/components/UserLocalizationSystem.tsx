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
          <Badge variant="secondary">i18n</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="localization">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="localization">Localization</TabsTrigger>
            <TabsTrigger value="languages">Languages</TabsTrigger>
            <TabsTrigger value="translations">Translations</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="localization" className="mt-4">
            <p className="text-muted-foreground">Multi-language support and localization management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
