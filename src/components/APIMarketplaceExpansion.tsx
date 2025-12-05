import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Storefront, Sparkle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APIMarketplaceExpansion() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Storefront className="w-5 h-5 text-primary" weight="duotone" />
          API Marketplace Expansion
          <Badge variant="secondary">50+ APIs</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="marketplace">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            <TabsTrigger value="apis">APIs</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="docs">Documentation</TabsTrigger>
          </TabsList>
          <TabsContent value="marketplace" className="mt-4">
            <p className="text-muted-foreground">Expanded API marketplace with more integrations</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

