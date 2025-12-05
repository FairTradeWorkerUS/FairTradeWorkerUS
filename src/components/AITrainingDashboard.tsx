import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain } from '@phosphor-icons/react';

export function AITrainingDashboard() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" weight="duotone" />
          AI Training Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Monitor and manage AI model training</p>
      </CardContent>
    </Card>
  );
}

