/**
 * Contractor Streak Tracker Component
 * 
 * Gamify consistent work without being annoying (like Duolingo but not evil).
 * 
 * Rules:
 * - Track streaks silently in the background
 * - Show current streaks on contractor dashboard
 * - Celebrate milestones: "🔥 10 jobs in a row!"
 * - No penalty for breaking streaks (just starts over)
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Star, MessageCircle, Camera, Trophy, TrendingUp } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { motion } from 'framer-motion';

export type StreakType = 'job' | 'rating' | 'response' | 'photo';

export interface Streak {
  type: StreakType;
  currentCount: number;
  bestCount: number;
  lastUpdated: Date;
}

interface StreakTrackerProps {
  contractorId: string;
}

const streakConfig: Record<StreakType, { icon: typeof Flame; label: string; emoji: string }> = {
  job: { icon: Flame, label: 'Job Streak', emoji: '🔥' },
  rating: { icon: Star, label: 'Rating Streak', emoji: '⭐' },
  response: { icon: MessageCircle, label: 'Response Streak', emoji: '💬' },
  photo: { icon: Camera, label: 'Photo Streak', emoji: '📸' },
};

const milestones = [10, 25, 50, 100];

export function StreakTracker({ contractorId }: StreakTrackerProps) {
  const [streaks, setStreaks] = useState<Streak[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [celebratedMilestone, setCelebratedMilestone] = useState<number | null>(null);

  const featureEnabled = isEnabled('streak_tracker');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchStreaks = async () => {
      try {
        const response = await fetch(`/api/streaks?contractorId=${contractorId}`);
        if (response.ok) {
          const data = await response.json();
          setStreaks(data.streaks || []);

          // Check for new milestones
          data.streaks?.forEach((streak: Streak) => {
            if (milestones.includes(streak.currentCount) && 
                streak.currentCount === streak.bestCount) {
              setCelebratedMilestone(streak.currentCount);
              setTimeout(() => setCelebratedMilestone(null), 3000);
            }
          });
        }
      } catch (error) {
        console.error('Error fetching streaks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStreaks();
    const interval = setInterval(fetchStreaks, 60000); // Poll every minute
    return () => clearInterval(interval);
  }, [contractorId, featureEnabled]);

  if (!featureEnabled) {
    return null;
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">Loading streaks...</div>
        </CardContent>
      </Card>
    );
  }

  if (streaks.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          <Flame className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Start building your streaks!</p>
          <p className="text-xs mt-1">Complete jobs, get great ratings, respond quickly</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Milestone Celebration */}
      {celebratedMilestone && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
            <div className="bg-yellow-400 text-yellow-900 rounded-full p-8 text-center shadow-2xl">
              <Flame className="w-16 h-16 mx-auto mb-2" />
              <div className="text-4xl font-bold">{celebratedMilestone}</div>
              <div className="text-lg">Streak Milestone!</div>
            </div>
        </motion.div>
      )}

      <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          Your Streaks
        </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {streaks.map((streak) => {
            const config = streakConfig[streak.type];
            const Icon = config.icon;
            const isMilestone = milestones.includes(streak.currentCount);
            const nextMilestone = milestones.find(m => m > streak.currentCount) || null;

            return (
              <div
                key={streak.type}
                className={`p-4 rounded-lg border-2 ${
                  isMilestone
                    ? 'border-yellow-400 bg-yellow-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className="w-5 h-5 text-orange-500" />
                    <span className="font-semibold">{config.label}</span>
                  </div>
                  {isMilestone && (
                    <Badge className="bg-yellow-400 text-yellow-900">
                      <Trophy className="w-3 h-3 mr-1" />
                      Milestone!
                    </Badge>
                  )}
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-3xl font-bold text-orange-600">
                      {streak.currentCount}
                    </div>
                    <div className="text-sm text-gray-600">
                      {streak.currentCount === 1 ? 'day' : 'days'} in a row
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Best ever</div>
                    <div className="text-lg font-semibold text-gray-700">
                      {streak.bestCount}
                    </div>
                  </div>
                </div>

                {nextMilestone && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span>Next milestone: {nextMilestone}</span>
                      <span>
                        {nextMilestone - streak.currentCount} more to go
                      </span>
                    </div>
                    <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-orange-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${(streak.currentCount / nextMilestone) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Profile Badge Display */}
      {streaks.some(s => s.currentCount >= 10) && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-semibold">Streak Visible on Profile</p>
                <p className="text-xs text-gray-600">
                  Your active streaks are shown on your public profile
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

