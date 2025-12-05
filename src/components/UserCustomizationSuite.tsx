import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sliders, Palette } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserCustomizationSuite() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-primary" weight="duotone" />
          User Customization Suite
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="customization">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="customization">Customization</TabsTrigger>
            <TabsTrigger value="themes">Themes</TabsTrigger>
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>
          <TabsContent value="customization" className="mt-4">
            <p className="text-muted-foreground">Customize your platform experience</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

