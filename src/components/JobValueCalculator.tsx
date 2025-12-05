import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator } from '@phosphor-icons/react';

export function JobValueCalculator() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" weight="duotone" />
          Job Value Calculator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">ROI and value calculations for jobs</p>
      </CardContent>
    </Card>
  );
}

