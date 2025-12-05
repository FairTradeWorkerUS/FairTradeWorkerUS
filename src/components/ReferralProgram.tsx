import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gift,
  UserPlus,
  ShareNetwork,
  CurrencyDollar,
  TrendUp,
  CheckCircle,
  Clock,
  Medal,
  Users,
  Copy,
  QrCode,
  Link
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface Referral {
  id: string;
  name: string;
  email: string;
  status: 'pending' | 'signed-up' | 'completed-job' | 'paid';
  reward: number;
  date: string;
  type: 'contractor' | 'homeowner' | 'operator';
}

export function ReferralProgram() {
  const [referrals, setReferrals] = useState<Referral[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john@email.com',
      status: 'completed-job',
      reward: 50,
      date: '2025-01-15',
      type: 'contractor',
    },
    {
      id: '2',
      name: 'Sarah Davis',
      email: 'sarah@email.com',
      status: 'signed-up',
      reward: 25,
      date: '2025-01-18',
      type: 'homeowner',
    },
    {
      id: '3',
      name: 'Mike Wilson',
      email: 'mike@email.com',
      status: 'pending',
      reward: 0,
      date: '2025-01-19',
      type: 'contractor',
    },
  ]);

  const referralLink = 'https://fairtradeworker.com/ref/ABC123';
  const referralCode = 'ABC123';

  const totalEarned = referrals
    .filter(r => r.status === 'paid' || r.status === 'completed-job')
    .reduce((sum, r) => sum + r.reward, 0);
  const pendingRewards = referrals
    .filter(r => r.status === 'signed-up' || r.status === 'completed-job')
    .reduce((sum, r) => sum + r.reward, 0);
  const totalReferrals = referrals.length;
  const activeReferrals = referrals.filter(r => r.status !== 'pending').length;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied!');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    toast.success('Referral code copied!');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Gift className="w-10 h-10 text-primary" weight="duotone" />
            <div>
              <h1 className="text-4xl font-bold">Referral Program</h1>
              <p className="text-muted-foreground">
                Earn rewards by referring contractors, homeowners, and operators
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Earned</span>
                <CurrencyDollar className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${totalEarned}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pending Rewards</span>
                <Clock className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${pendingRewards}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Referrals</span>
                <Users className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{totalReferrals}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Referrals</span>
                <CheckCircle className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{activeReferrals}</p>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="share" className="space-y-6">
          <TabsList>
            <TabsTrigger value="share">Share & Earn</TabsTrigger>
            <TabsTrigger value="referrals">My Referrals</TabsTrigger>
            <TabsTrigger value="rewards">Rewards</TabsTrigger>
          </TabsList>

          {/* Share Tab */}
          <TabsContent value="share">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Your Referral Link</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Referral Link</Label>
                    <div className="flex gap-2">
                      <Input value={referralLink} readOnly className="flex-1" />
                      <Button onClick={handleCopyLink}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label>Referral Code</Label>
                    <div className="flex gap-2">
                      <Input value={referralCode} readOnly className="flex-1" />
                      <Button onClick={handleCopyCode}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <h3 className="font-bold mb-2">How It Works</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>1. Share your referral link or code</li>
                      <li>2. When someone signs up using your link, you earn $25</li>
                      <li>3. When they complete their first job, you earn an additional $25</li>
                      <li>4. Rewards are paid out monthly</li>
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Reward Tiers</h2>
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-primary" />
                        <span className="font-semibold">Sign-Up Reward</span>
                      </div>
                      <span className="text-2xl font-bold text-green-600">$25</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Earned when someone signs up using your referral link
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-primary" />
                        <span className="font-semibold">First Job Reward</span>
                      </div>
                      <span className="text-2xl font-bold text-green-600">$25</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Earned when your referral completes their first job
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg bg-primary/5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Medal className="w-5 h-5 text-primary" />
                        <span className="font-semibold">Total Per Referral</span>
                      </div>
                      <span className="text-2xl font-bold text-primary">$50</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Maximum earnings per successful referral
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">My Referrals</h2>
              <div className="space-y-4">
                {referrals.map((referral) => (
                  <div key={referral.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{referral.name}</h3>
                          <Badge variant="outline">{referral.type}</Badge>
                          <Badge
                            className={
                              referral.status === 'paid' ? 'bg-green-500' :
                              referral.status === 'completed-job' ? 'bg-blue-500' :
                              referral.status === 'signed-up' ? 'bg-yellow-500' :
                              'bg-gray-500'
                            }
                          >
                            {referral.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{referral.email}</span>
                          <span>Referred: {new Date(referral.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        {referral.reward > 0 && (
                          <p className="text-2xl font-bold text-green-600">
                            ${referral.reward}
                          </p>
                        )}
                        {referral.status === 'pending' && (
                          <p className="text-sm text-muted-foreground">Pending</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Rewards Tab */}
          <TabsContent value="rewards">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Reward Summary</h2>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Earned</span>
                    <span className="font-bold text-green-600">${totalEarned}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending Rewards</span>
                    <span className="font-bold text-yellow-600">${pendingRewards}</span>
                  </div>
                  <div className="border-t pt-4 flex justify-between font-bold text-lg">
                    <span>Available Balance</span>
                    <span className="text-primary">${totalEarned + pendingRewards}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Payout Information</h2>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Next Payout Date:</span>
                    <p className="font-semibold">February 1, 2025</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Minimum Payout:</span>
                    <p className="font-semibold">$50</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Payment Method:</span>
                    <p className="font-semibold">Bank Transfer / PayPal</p>
                  </div>
                  <PushableButton size="lg" color="#008bf8" className="w-full mt-4">
                    Request Payout
                  </PushableButton>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
