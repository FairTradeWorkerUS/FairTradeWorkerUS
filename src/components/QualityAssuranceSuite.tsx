import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ShieldCheck } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function QualityAssuranceSuite() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" weight="duotone" />
          Quality Assurance Suite
          <Badge variant="default">A+ quality</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="qa">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="qa">QA</TabsTrigger>
            <TabsTrigger value="testing">Testing</TabsTrigger>
            <TabsTrigger value="standards">Standards</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          <TabsContent value="qa" className="mt-4">
            <p className="text-muted-foreground">Comprehensive quality assurance and testing suite</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

