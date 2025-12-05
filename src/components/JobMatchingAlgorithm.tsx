import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target } from '@phosphor-icons/react';

export function JobMatchingAlgorithm() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Job Matching Algorithm
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Advanced ML-powered job matching system</p>
      </CardContent>
    </Card>
  );
}

