/**
 * Contractor Recruitment Tools Component
 * 
 * Help operators find and onboard contractors.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, TrendingUp } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface RecruitmentToolsProps {
  territoryId: string;
}

export function RecruitmentTools({ territoryId }: RecruitmentToolsProps) {
  const featureEnabled = isEnabled('contractor_recruitment_tools');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Recruitment Tools
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-2">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold mb-1">0</div>
              <div className="text-sm text-gray-600">Prospects</div>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold mb-1">0</div>
              <div className="text-sm text-gray-600">In Pipeline</div>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold mb-1">0%</div>
              <div className="text-sm text-gray-600">Conversion Rate</div>
            </CardContent>
          </Card>
        </div>
        <Button className="w-full bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Prospect
        </Button>
      </CardContent>
    </Card>
  );
}

