import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Certificate, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ContractorCertificationTracker() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Certificate className="w-5 h-5 text-primary" weight="duotone" />
          Certification Tracker
          <Badge variant="secondary">Certifications</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="certifications">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="certifications">Certifications</TabsTrigger>
            <TabsTrigger value="expiring">Expiring</TabsTrigger>
            <TabsTrigger value="renewals">Renewals</TabsTrigger>
            <TabsTrigger value="tracking">Tracking</TabsTrigger>
          </TabsList>
          <TabsContent value="certifications" className="mt-4">
            <p className="text-muted-foreground">Certification tracking and renewal management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
