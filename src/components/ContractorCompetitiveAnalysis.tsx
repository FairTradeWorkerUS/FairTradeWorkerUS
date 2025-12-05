import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy } from '@phosphor-icons/react';

export function ContractorCompetitiveAnalysis() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" weight="duotone" />
          Contractor Competitive Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Competitive positioning analysis for contractors</p>
      </CardContent>
    </Card>
  );
}

