import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GridFour } from '@phosphor-icons/react';

export function CustomizableDashboardBuilder() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GridFour className="w-5 h-5 text-primary" weight="duotone" />
          Customizable Dashboard Builder
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Build custom dashboards with drag-and-drop widgets</p>
      </CardContent>
    </Card>
  );
}

