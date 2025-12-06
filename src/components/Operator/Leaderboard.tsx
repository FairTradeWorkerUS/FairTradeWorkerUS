/**
 * Territory Performance Leaderboard Component
 * 
 * Show territory performance vs other territories.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface LeaderboardProps {
  territoryId: string;
  currentRank: number;
  territories: Array<{
    id: string;
    name: string;
    rank: number;
    jobsCompleted: number;
    revenue: number;
    contractorCount: number;
    satisfaction: number;
    growthRate: number;
  }>;
}

export function Leaderboard({ territoryId, currentRank, territories }: LeaderboardProps) {
  const featureEnabled = isEnabled('territory_leaderboard');

  if (!featureEnabled) {
    return null;
  }

  const getTrendIcon = (growthRate: number) => {
    if (growthRate > 0) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (growthRate < 0) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-600" />
          Territory Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {territories.map((territory) => {
          const isCurrent = territory.id === territoryId;
          return (
            <Card
              key={territory.id}
              className={`border-2 ${isCurrent ? 'border-blue-500 bg-blue-50' : ''}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      territory.rank <= 3 ? 'bg-yellow-500 text-white' : 'bg-gray-200'
                    }`}>
                      {territory.rank}
                    </div>
                    <div>
                      <div className="font-semibold flex items-center gap-2">
                        {territory.name}
                        {isCurrent && <Badge>Your Territory</Badge>}
                      </div>
                      <div className="text-sm text-gray-600">
                        {territory.jobsCompleted} jobs • ${territory.revenue.toLocaleString()} revenue
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(territory.growthRate)}
                    <span className="text-sm font-semibold">
                      {territory.growthRate > 0 ? '+' : ''}{territory.growthRate}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  );
}

