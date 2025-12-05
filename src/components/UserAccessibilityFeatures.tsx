import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accessibility, Eye } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function UserAccessibilityFeatures() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Accessibility className="w-5 h-5 text-primary" weight="duotone" />
          Accessibility Features
          <Badge variant="default">WCAG 2.1 AA</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="features">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="tools">Tools</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
          </TabsList>
          <TabsContent value="features" className="mt-4">
            <p className="text-muted-foreground">Accessibility features and tools</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

