import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GraduationCap } from '@phosphor-icons/react';

export function ContractorSkillDevelopment() {
  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-primary" weight="duotone" />
          Contractor Skill Development
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Skill tracking and development recommendations</p>
      </CardContent>
    </Card>
  );
}

