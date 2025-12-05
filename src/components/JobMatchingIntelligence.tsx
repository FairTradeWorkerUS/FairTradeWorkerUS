import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link, Sparkle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function JobMatchingIntelligence() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link className="w-5 h-5 text-primary" weight="duotone" />
          Job Matching Intelligence
          <Badge variant="secondary">Matching</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="matching">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="matching">Matching</TabsTrigger>
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="algorithm">Algorithm</TabsTrigger>
            <TabsTrigger value="optimization">Optimization</TabsTrigger>
          </TabsList>
          <TabsContent value="matching" className="mt-4">
            <p className="text-muted-foreground">Advanced job matching intelligence and algorithm optimization</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

