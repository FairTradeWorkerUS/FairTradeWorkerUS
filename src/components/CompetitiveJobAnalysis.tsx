import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartBar } from '@phosphor-icons/react';

export function CompetitiveJobAnalysis() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
          Competitive Job Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Compare jobs with competitors</p>
      </CardContent>
    </Card>
  );
}

