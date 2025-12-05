import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function SecurityAuditSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" weight="duotone" />
          Security Audit System
          <Badge variant="default">A+ security</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="audit">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="audit">Audit</TabsTrigger>
            <TabsTrigger value="vulnerabilities">Vulnerabilities</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          <TabsContent value="audit" className="mt-4">
            <p className="text-muted-foreground">Security auditing and vulnerability management</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

