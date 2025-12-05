import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Scales, CheckCircle } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ComplianceManagementSystem() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scales className="w-5 h-5 text-primary" weight="duotone" />
          Compliance Management System
          <Badge variant="default">98% compliant</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="compliance">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
            <TabsTrigger value="requirements">Requirements</TabsTrigger>
            <TabsTrigger value="audits">Audits</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          <TabsContent value="compliance" className="mt-4">
            <p className="text-muted-foreground">Comprehensive compliance management and tracking</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

