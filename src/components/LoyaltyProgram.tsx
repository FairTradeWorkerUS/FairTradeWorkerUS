import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Star,
  Trophy,
  Gift,
  Award,
  TrendingUp,
  Target,
  CheckCircle,
  Clock,
  Sparkle,
  Crown
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';

interface Tier {
  name: string;
  level: number;
  pointsRequired: number;
  benefits: string[];
  color: string;
  icon: any;
}

interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  category: 'discount' | 'feature' | 'badge' | 'exclusive';
  available: boolean;
}

export function LoyaltyProgram() {
  const [currentPoints, setCurrentPoints] = useState(2847);
  const [currentTier, setCurrentTier] = useState(2); // Bronze = 0, Silver = 1, Gold = 2, Platinum = 3

  const tiers: Tier[] = [
    {
      name: 'Bronze',
      level: 0,
      pointsRequired: 0,
      benefits: ['Basic platform access', 'Standard support'],
      color: 'bg-orange-500',
      icon: Star,
    },
    {
      name: 'Silver',
      level: 1,
      pointsRequired: 500,
      benefits: ['Priority support', '5% discount on platform fees', 'Early access to features'],
      color: 'bg-gray-400',
      icon: Star,
    },
    {
      name: 'Gold',
      level: 2,
      pointsRequired: 2000,
      benefits: ['VIP support', '10% discount on platform fees', 'Exclusive features', 'Priority job matching'],
      color: 'bg-yellow-500',
      icon: Trophy,
    },
    {
      name: 'Platinum',
      level: 3,
      pointsRequired: 5000,
      benefits: ['Dedicated account manager', '15% discount on platform fees', 'All exclusive features', 'Highest priority matching', 'Custom integrations'],
      color: 'bg-purple-500',
      icon: Crown,
    },
  ];

  const rewards: Reward[] = [
    {
      id: '1',
      name: '10% Platform Fee Discount',
      description: 'Get 10% off all platform fees for 30 days',
      pointsCost: 500,
      category: 'discount',
      available: true,
    },
    {
      id: '2',
      name: 'Featured Profile Badge',
      description: 'Get a featured badge on your profile for 60 days',
      pointsCost: 300,
      category: 'badge',
      available: true,
    },
    {
      id: '3',
      name: 'Priority Support Access',
      description: 'Unlock priority support for 90 days',
      pointsCost: 400,
      category: 'feature',
      available: true,
    },
    {
      id: '4',
      name: 'Exclusive Training Course',
      description: 'Access to exclusive advanced training course',
      pointsCost: 800,
      category: 'exclusive',
      available: false,
    },
  ];

  const currentTierData = tiers[currentTier];
  const nextTier = tiers[currentTier + 1];
  const pointsToNextTier = nextTier ? nextTier.pointsRequired - currentPoints : 0;
  const progressToNextTier = nextTier ? ((currentPoints - currentTierData.pointsRequired) / (nextTier.pointsRequired - currentTierData.pointsRequired)) * 100 : 100;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Star className="w-10 h-10 text-primary" weight="duotone" />
            <div>
              <h1 className="text-4xl font-bold">Loyalty Program</h1>
              <p className="text-muted-foreground">
                Earn points, unlock tiers, and redeem rewards
              </p>
            </div>
          </div>
        </div>

        {/* Current Status */}
        <Card className="p-8 mb-6 bg-gradient-to-br from-primary/10 to-primary/5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <currentTierData.icon className={`w-12 h-12 ${currentTierData.color.replace('bg-', 'text-')}`} weight="fill" />
                <div>
                  <h2 className="text-3xl font-bold">{currentTierData.name} Member</h2>
                  <p className="text-muted-foreground">Level {currentTierData.level + 1}</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-1">Current Points</p>
              <p className="text-4xl font-bold">{currentPoints.toLocaleString()}</p>
            </div>
          </div>

          {nextTier && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Progress to {nextTier.name}
                </span>
                <span className="text-sm font-semibold">
                  {pointsToNextTier} points needed
                </span>
              </div>
              <Progress value={progressToNextTier} className="h-3" />
            </div>
          )}
        </Card>

        <Tabs defaultValue="tiers" className="space-y-6">
          <TabsList>
            <TabsTrigger value="tiers">Tiers & Benefits</TabsTrigger>
            <TabsTrigger value="rewards">Redeem Rewards</TabsTrigger>
            <TabsTrigger value="points">Earn Points</TabsTrigger>
          </TabsList>

          {/* Tiers Tab */}
          <TabsContent value="tiers">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {tiers.map((tier, index) => {
                const Icon = tier.icon;
                const isCurrentTier = index === currentTier;
                const isUnlocked = currentPoints >= tier.pointsRequired;
                return (
                  <Card
                    key={index}
                    className={`p-6 ${
                      isCurrentTier ? 'border-2 border-primary bg-primary/5' : ''
                    } ${isUnlocked ? '' : 'opacity-60'}`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <Icon className={`w-8 h-8 ${tier.color.replace('bg-', 'text-')}`} weight={isCurrentTier ? 'fill' : 'regular'} />
                      <div>
                        <h3 className="text-xl font-bold">{tier.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {tier.pointsRequired} points
                        </p>
                      </div>
                    </div>
                    {isCurrentTier && (
                      <Badge className="bg-primary mb-4">Current Tier</Badge>
                    )}
                    {isUnlocked && !isCurrentTier && (
                      <Badge className="bg-green-500 mb-4">Unlocked</Badge>
                    )}
                    {!isUnlocked && (
                      <Badge className="bg-gray-500 mb-4">Locked</Badge>
                    )}
                    <ul className="space-y-2 text-sm">
                      {tier.benefits.map((benefit, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                            isUnlocked ? 'text-green-500' : 'text-gray-400'
                          }`} />
                          <span className={isUnlocked ? '' : 'text-muted-foreground'}>
                            {benefit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Rewards Tab */}
          <TabsContent value="rewards">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rewards.map((reward) => (
                <Card key={reward.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold mb-2">{reward.name}</h3>
                      <p className="text-sm text-muted-foreground">{reward.description}</p>
                    </div>
                    <Badge variant="outline">{reward.category}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-bold">{reward.pointsCost} points</span>
                    </div>
                    <PushableButton
                      size="sm"
                      color="#008bf8"
                      disabled={!reward.available || currentPoints < reward.pointsCost}
                    >
                      Redeem
                    </PushableButton>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Earn Points Tab */}
          <TabsContent value="points">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Ways to Earn Points</h2>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">Complete a Job</h3>
                      <p className="text-sm text-muted-foreground">
                        Earn points for every completed job
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">+50</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">Get a 5-Star Review</h3>
                      <p className="text-sm text-muted-foreground">
                        Earn bonus points for excellent reviews
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">+25</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">Refer a Friend</h3>
                      <p className="text-sm text-muted-foreground">
                        Earn points when your referral signs up
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">+100</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold mb-1">Complete Training Course</h3>
                      <p className="text-sm text-muted-foreground">
                        Earn points for completing educational content
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">+75</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
