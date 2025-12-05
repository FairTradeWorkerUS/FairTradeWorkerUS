import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Folder } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ContractorPortfolioManager() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" weight="duotone" />
          Portfolio Manager
          <Badge variant="secondary">Portfolio</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="portfolio">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="sharing">Sharing</TabsTrigger>
          </TabsList>
          <TabsContent value="portfolio" className="mt-4">
            <p className="text-muted-foreground">Portfolio management and project showcase</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

