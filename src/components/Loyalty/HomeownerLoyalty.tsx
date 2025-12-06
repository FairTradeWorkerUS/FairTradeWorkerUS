/**
 * Homeowner Loyalty Program Component
 * 
 * Reward homeowners who keep using the platform (simple, not complicated).
 * 
 * Rules:
 * - Every completed job = 1 point per $100 spent
 * - Points unlock discounts on platform fee:
 *   - 10 points: $5 off next job
 *   - 25 points: $10 off next job
 *   - 50 points: $20 off next job (you basically pay $0 platform fee)
 * - Points never expire
 * - That's it. No tiers. No complexity.
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Gift, Star, TrendingUp, CheckCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface LoyaltyReward {
  pointsRequired: number;
  discountAmount: number;
  unlocked: boolean;
}

interface HomeownerLoyaltyProps {
  userId: string;
  onRewardSelect?: (reward: LoyaltyReward) => void;
}

const rewards: LoyaltyReward[] = [
  { pointsRequired: 10, discountAmount: 5, unlocked: false },
  { pointsRequired: 25, discountAmount: 10, unlocked: false },
  { pointsRequired: 50, discountAmount: 20, unlocked: false },
];

export function HomeownerLoyalty({ userId, onRewardSelect }: HomeownerLoyaltyProps) {
  const [points, setPoints] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [availableRewards, setAvailableRewards] = useState<LoyaltyReward[]>(rewards);
  const [isLoading, setIsLoading] = useState(true);

  const featureEnabled = isEnabled('homeowner_loyalty');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchLoyalty = async () => {
      try {
        const response = await fetch(`/api/loyalty?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          setPoints(data.points || 0);
          setTotalEarned(data.totalEarned || 0);

          // Update reward unlock status
          const updated = rewards.map(reward => ({
            ...reward,
            unlocked: points >= reward.pointsRequired,
          }));
          setAvailableRewards(updated);
        }
      } catch (error) {
        console.error('Error fetching loyalty data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLoyalty();
  }, [userId, featureEnabled]);

  if (!featureEnabled) {
    return null;
  }

  const nextReward = availableRewards.find(r => !r.unlocked);
  const progressToNext = nextReward
    ? Math.round((points / nextReward.pointsRequired) * 100)
    : 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="w-5 h-5 text-purple-600" />
          Loyalty Points
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Points Display */}
        <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg">
          <div className="text-4xl font-bold text-purple-600 mb-1">{points}</div>
          <div className="text-sm text-gray-600">Points Available</div>
          <div className="text-xs text-gray-500 mt-1">
            {totalEarned} total points earned
          </div>
        </div>

        {/* Progress to Next Reward */}
        {nextReward && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Next reward at {nextReward.pointsRequired} points
              </span>
              <span className="font-semibold">
                {nextReward.pointsRequired - points} to go
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-purple-500 h-3 rounded-full transition-all"
                style={{ width: `${Math.min(progressToNext, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Available Rewards */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Your Rewards</h4>
          {availableRewards.map((reward, index) => (
            <Card
              key={index}
              className={`border-2 ${
                reward.unlocked
                  ? 'border-green-400 bg-green-50'
                  : 'border-gray-200'
              }`}
            >
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">
                        ${reward.discountAmount} off next job
                      </span>
                      {reward.unlocked && (
                        <Badge className="bg-green-600">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Available
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600">
                      {reward.pointsRequired} points required
                    </p>
                  </div>
                  {reward.unlocked && (
                    <Button
                      size="sm"
                      onClick={() => onRewardSelect?.(reward)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Use
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How It Works */}
        <div className="pt-4 border-t">
          <p className="text-xs text-gray-600">
            <strong>How it works:</strong> Earn 1 point per $100 spent on completed jobs.
            Points never expire. Rewards apply to platform fees.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

