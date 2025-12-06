/**
 * Territory Leaderboard Component
 * 
 * Show territory operators how they're doing (motivation + benchmarking).
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, TrendingUp } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface LeaderboardProps {
  territoryId: string;
}

export function Leaderboard({ territoryId }: LeaderboardProps) {
  const featureEnabled = isEnabled('territory_leaderboard');
  if (!featureEnabled) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h3 className="font-semibold">Territory Leaderboard</h3>
        </div>
        <p className="text-sm text-gray-600">Leaderboard coming soon...</p>
      </CardContent>
    </Card>
  );
}

