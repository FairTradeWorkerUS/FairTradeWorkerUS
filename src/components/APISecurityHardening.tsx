import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Lock } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function APISecurityHardening() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" weight="duotone" />
          API Security Hardening
          <Badge variant="default">A+ security</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="security">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="authentication">Auth</TabsTrigger>
            <TabsTrigger value="encryption">Encryption</TabsTrigger>
            <TabsTrigger value="audit">Audit</TabsTrigger>
          </TabsList>
          <TabsContent value="security" className="mt-4">
            <p className="text-muted-foreground">API security hardening and protection</p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
