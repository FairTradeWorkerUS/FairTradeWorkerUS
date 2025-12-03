import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Share,
  Copy,
  Users,
  CurrencyDollar,
  CheckCircle,
  Clock,
  Gift,
  QrCode,
  Pizza,
  MapPin,
} from '@phosphor-icons/react';
import type { Referral } from '@/lib/types';
import { toast } from 'sonner';

interface ReferralSystemProps {
  userId: string;
  referrals: Referral[];
  activeView?: string;
}

export function ReferralSystem({ userId, referrals, activeView = 'program' }: ReferralSystemProps) {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  const referralCode = `FTW-${userId.slice(0, 8).toUpperCase()}`;
  const referralLink = `https://fairtradeworker.app/join?ref=${referralCode}`;

  const totalEarnings = referrals
    .filter((r) => r.status === 'rewarded')
    .reduce((sum, r) => sum + r.reward, 0);

  const pendingEarnings = referrals
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.reward, 0);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied to clipboard!');
  };

  const handleSendInvite = async () => {
    if (!email.trim() || sending) return;

    setSending(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(`Invitation sent to ${email}!`);
      setEmail('');
    } catch (error) {
      toast.error('Failed to send invitation');
    } finally {
      setSending(false);
    }
  };

  const stats = [
    {
      label: 'Total Referrals',
      value: referrals.length,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Total Earnings',
      value: `$${totalEarnings.toLocaleString()}`,
      icon: CurrencyDollar,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      label: 'Pending Rewards',
      value: `$${pendingEarnings.toLocaleString()}`,
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Gift className="w-6 h-6 text-primary" weight="duotone" />
          <h2 className="text-3xl font-bold">Referral Program</h2>
        </div>
        <p className="text-muted-foreground">
          Earn rewards by inviting friends and contractors to FairTradeWorker
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} weight="duotone" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="glass-card p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold mb-2">Your Referral Code</h3>
              <p className="text-sm text-muted-foreground">
                Share this code. When they complete their first job, you get cash + hot Domino's pizza delivered. Zero budget, pure greed and cheese.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input value={referralCode} readOnly className="font-mono text-lg" />
                </div>
                <Button onClick={handleCopyLink} variant="secondary">
                  <Copy className="w-5 h-5 mr-2" weight="duotone" />
                  Copy Code
                </Button>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <Input value={referralLink} readOnly className="text-sm" />
                </div>
                <Button onClick={handleCopyLink}>
                  <Share className="w-5 h-5 mr-2" weight="duotone" />
                  Copy Link
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold mb-3">Send Invitation by Email</h4>
              <div className="flex gap-3">
                <Input
                  type="email"
                  placeholder="friend@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={sending}
                />
                <Button onClick={handleSendInvite} disabled={!email.trim() || sending}>
                  {sending ? 'Sending...' : 'Send Invite'}
                </Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" weight="duotone" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm mb-1">Delivery Address Required</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      Add your delivery address to receive pizza rewards when your referrals complete their first job.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        // Navigate to settings or open address modal
                        window.location.href = '/settings?tab=delivery-address';
                      }}
                    >
                      Add Delivery Address
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="pizza-consent"
                    className="mt-1"
                    defaultChecked
                    disabled
                  />
                  <label htmlFor="pizza-consent" className="text-sm">
                    <strong>Pizza Delivery Consent:</strong> By adding a delivery address, you consent to receive pizza rewards. 
                    (Unofficial API via Pizzaboy wrapper; delivery subject to Domino's availability and not guaranteed 100%.)
                  </label>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="glass-card p-6">
          <div className="space-y-4">
            <h3 className="text-xl font-bold">Referral History</h3>
            <Separator />

            {referrals.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" weight="duotone" />
                <p>No referrals yet</p>
                <p className="text-sm">Start inviting friends to earn rewards!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {referrals.map((referral) => (
                  <motion.div
                    key={referral.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {referral.status === 'rewarded' ? (
                            <CheckCircle className="w-5 h-5 text-accent" weight="fill" />
                          ) : referral.status === 'completed' ? (
                            <Clock className="w-5 h-5 text-warning" weight="duotone" />
                          ) : (
                            <Clock className="w-5 h-5 text-muted-foreground" weight="duotone" />
                          )}
                          <div>
                            <p className="font-medium">
                              Referral #{referral.id.slice(0, 8)}
                              {referral.rewardType && (
                                <span className="text-xs ml-2 text-muted-foreground">
                                  ({referral.rewardType})
                                </span>
                              )}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(referral.createdAt).toLocaleDateString()}
                            </p>
                            {referral.status === 'rewarded' && referral.pizzaSent && (
                              <div className="flex items-center gap-1 mt-1">
                                <Pizza className="w-4 h-4 text-accent" weight="fill" />
                                <span className="text-xs text-accent">Pizza sent!</span>
                              </div>
                            )}
                            {referral.status === 'completed' && !referral.pizzaSent && (
                              <div className="text-xs mt-2 space-y-1">
                                {referral.rewardType === 'contractor' ? (
                                  <p className="text-warning font-medium">
                                    Your referral crushed it. $100 hitting your Stripe + large pepperoni en route.
                                  </p>
                                ) : (
                                  <p className="text-warning font-medium">
                                    Friend fixed their sink? $50 credit loaded + medium pie incoming. Box has our shoutout.
                                  </p>
                                )}
                                {referral.pizzaOrderId && (
                                  <a 
                                    href={`https://www.dominos.com/en/pages/tracker/#/track/order/${referral.pizzaOrderId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent hover:underline"
                                  >
                                    Track order →
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            ${referral.reward.toLocaleString()}
                            {referral.status === 'rewarded' && referral.rewardType === 'contractor' && (
                              <span className="text-xs text-muted-foreground block">+ $15 pizza</span>
                            )}
                          </p>
                          <Badge
                            variant={
                              referral.status === 'rewarded'
                                ? 'secondary'
                                : referral.status === 'completed'
                                ? 'outline'
                                : 'default'
                            }
                          >
                            {referral.status}
                          </Badge>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      <Card className="glass-card p-6" style={{ backgroundColor: 'var(--card)' }}>
        <div className="space-y-3">
          <h3 className="text-xl font-bold">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge className="w-8 h-8 flex items-center justify-center">1</Badge>
                <h4 className="font-semibold">Share Your Code</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Send your unique referral code or link to friends
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge className="w-8 h-8 flex items-center justify-center">2</Badge>
                <h4 className="font-semibold">They Sign Up</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Your friend creates an account using your code
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge className="w-8 h-8 flex items-center justify-center">3</Badge>
                <h4 className="font-semibold">Earn Rewards</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                When they complete their first paid job:
                <br />• Contractor referral: $100 cash + $15 Domino's pizza
                <br />• Homeowner referral: $50 account credit + $15 Domino's pizza
                <br />
                <span className="text-xs italic">All funded from the $20 platform fee. Zero budget needed.</span>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
