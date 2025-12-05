import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Megaphone } from '@phosphor-icons/react';

export function MarketingDashboard() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-primary" weight="duotone" />
          Marketing Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Marketing metrics and campaign performance</p>
      </CardContent>
    </Card>
  );
}

