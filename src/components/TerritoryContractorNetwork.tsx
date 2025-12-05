import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network, Users } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TerritoryContractorNetwork() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="w-5 h-5 text-primary" weight="duotone" />
          Territory Contractor Network
          <Badge variant="secondary">Network</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="network">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="network">Network</TabsTrigger>
            <TabsTrigger value="contractors">Contractors</TabsTrigger>
            <TabsTrigger value="connections">Connections</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          <TabsContent value="network" className="mt-4">
            <p className="text-muted-foreground">Territory contractor network analysis</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
