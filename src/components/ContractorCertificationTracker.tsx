import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Certificate } from '@phosphor-icons/react';

export function ContractorCertificationTracker() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Certificate className="w-5 h-5 text-primary" weight="duotone" />
          Certification Tracker
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Track and manage contractor certifications</p>
      </CardContent>
    </Card>
  );
}

