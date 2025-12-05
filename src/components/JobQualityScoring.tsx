import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function JobQualityScoring() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="w-5 h-5 text-primary" weight="duotone" />
          Job Quality Scoring
          <Badge variant="secondary">Quality</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="scoring">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="scoring">Scoring</TabsTrigger>
            <TabsTrigger value="quality">Quality</TabsTrigger>
            <TabsTrigger value="standards">Standards</TabsTrigger>
            <TabsTrigger value="improvement">Improvement</TabsTrigger>
          </TabsList>
          <TabsContent value="scoring" className="mt-4">
            <p className="text-muted-foreground">Job quality scoring and assessment system</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

