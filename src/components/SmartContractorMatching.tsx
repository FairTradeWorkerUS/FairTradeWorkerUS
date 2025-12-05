import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, Sparkle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function SmartContractorMatching() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Smart Contractor Matching
          <Badge variant="secondary">AI-powered</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="matching">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="matching">Matching</TabsTrigger>
            <TabsTrigger value="algorithm">Algorithm</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>
          <TabsContent value="matching" className="mt-4">
            <p className="text-muted-foreground">AI-powered contractor matching system</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

