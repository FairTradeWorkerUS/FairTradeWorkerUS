import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Warning } from '@phosphor-icons/react';

export function JobRiskAssessment() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Warning className="w-5 h-5 text-primary" weight="duotone" />
          Job Risk Assessment
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Comprehensive risk analysis for job postings</p>
      </CardContent>
    </Card>
  );
}

