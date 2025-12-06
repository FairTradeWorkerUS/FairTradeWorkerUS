// FIRST 300: Complete overhaul - Modern, engaging launch page
'use client';

import { useEffect, useState, useMemo } from 'react';
import { MapPin, CheckCircle, WarningCircle, Clock, Lightning, Star, ArrowRight, Trophy, Users, TrendUp, ShieldCheck } from '@phosphor-icons/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { First300Counter } from '@/components/First300Counter';
import { getFirst300Count, getFirst300ClaimedZips, FIRST_300_TOTAL, type First300Claim } from '@/lib/first300';
import { territoryZips } from '@/lib/territory-data';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export function First300Page() {
  const [count, setCount] = useState<number | null>(null);
  const [claimedZips, setClaimedZips] = useState<First300Claim[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [countData, zipsData] = await Promise.all([
        getFirst300Count(),
        getFirst300ClaimedZips()
      ]);
      setCount(countData);
      setClaimedZips(zipsData);
    } catch (error) {
      console.error('Failed to fetch First 300 data:', error);
      toast.error('Failed to load First Priority data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleClaimClick = () => {
    window.location.hash = '#territories';
    // Also trigger navigation if needed
    if (window.location.hash) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  };

  const territoriesClaimed = useMemo(() => FIRST_300_TOTAL - (count || 0), [count]);
  const statesCovered = useMemo(() => new Set(claimedZips.map(z => z.zip.substring(0, 2))).size, [claimedZips]);
  const isComplete = useMemo(() => count !== null && count <= 0, [count]);
  const percentageClaimed = useMemo(() => Math.round((territoriesClaimed / FIRST_300_TOTAL) * 100), [territoriesClaimed]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading First Priority launch...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5"></div>
        <div className="container max-w-7xl mx-auto px-4 py-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <Badge className="mb-4 px-4 py-1 text-sm font-semibold bg-primary/10 text-primary border-primary/20">
              <Lightning className="w-4 h-4 mr-2" weight="fill" />
              Limited Time Launch
            </Badge>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              First Priority Launch
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
              Claim your territory <span className="font-bold text-foreground">FREE forever</span>. The first 300 operators get exclusive First Priority on every lead in their county — no monthly fees, ever.
            </p>
            
            {/* Countdown Counter - Prominent */}
            <div className="mb-8">
              <First300Counter />
            </div>

            {/* Main CTA */}
            {!isComplete && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="flex flex-col items-center gap-4"
              >
                <PushableButton
                  size="lg"
                  onClick={handleClaimClick}
                  color="#008bf8"
                  className="text-lg px-12 py-6 shadow-lg hover:shadow-xl transition-all"
                >
                  <Trophy className="w-6 h-6 mr-2" weight="fill" />
                  Claim Your Free Territory Now
                  <ArrowRight className="w-6 h-6 ml-2" />
                </PushableButton>
                <p className="text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Only {count} spots remaining nationwide
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="max-w-4xl mx-auto mb-12"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-foreground">Progress</span>
              <span className="text-sm font-bold text-primary">{percentageClaimed}% Claimed</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentageClaimed}%` }}
                transition={{ delay: 0.6, duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
              <span>{territoriesClaimed} of {FIRST_300_TOTAL} claimed</span>
              <span>{count} spots left</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Grid - Enhanced */}
      <div className="container max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-2 border-primary/20 hover:border-primary/40 transition-all" style={{ backgroundColor: 'var(--card)' }}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2" style={{ color: 'var(--card-foreground)' }}>
                    <Clock className="w-6 h-6 text-primary" weight="duotone" />
                    Spots Remaining
                  </CardTitle>
                  <Badge variant="destructive" className="text-lg font-bold">
                    {count !== null ? count : '—'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {isComplete ? 'All First Priority spots are claimed' : 'Hurry! Spots are filling up fast'}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-2 border-green-500/20 hover:border-green-500/40 transition-all" style={{ backgroundColor: 'var(--card)' }}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2" style={{ color: 'var(--card-foreground)' }}>
                    <CheckCircle className="w-6 h-6 text-green-600" weight="duotone" />
                    Territories Claimed
                  </CardTitle>
                  <Badge variant="default" className="text-lg font-bold bg-green-600">
                    {territoriesClaimed}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  First Priority territories already active
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-2 border-blue-500/20 hover:border-blue-500/40 transition-all" style={{ backgroundColor: 'var(--card)' }}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2" style={{ color: 'var(--card-foreground)' }}>
                    <MapPin className="w-6 h-6 text-blue-600" weight="duotone" />
                    Coverage
                  </CardTitle>
                  <Badge variant="default" className="text-lg font-bold bg-blue-600">
                    {statesCovered}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  States with First Priority territories
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <Card className="border-2 border-green-500/30 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20" style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-lg bg-green-500/10">
                  <Trophy className="w-8 h-8 text-green-600" weight="fill" />
                </div>
                <CardTitle className="text-2xl" style={{ color: 'var(--card-foreground)' }}>
                  First 300 Benefits
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">First Priority Forever</p>
                  <p className="text-sm text-muted-foreground">Exclusive access to every lead in your county before Second Priority operators</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">100% Free Forever</p>
                  <p className="text-sm text-muted-foreground">No monthly fees, no recurring charges — completely free for life</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">Exclusive Territory Rights</p>
                  <p className="text-sm text-muted-foreground">Build your contractor network with guaranteed first access to all leads</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">Grandfathered Pricing</p>
                  <p className="text-sm text-muted-foreground">Your free status is locked in — even if you expand to more territories later</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-orange-500/30 bg-gradient-to-br from-orange-50/50 to-transparent dark:from-orange-950/20" style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-lg bg-orange-500/10">
                  <WarningCircle className="w-8 h-8 text-orange-600" weight="fill" />
                </div>
                <CardTitle className="text-2xl" style={{ color: 'var(--card-foreground)' }}>
                  After First 300
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <WarningCircle className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">FIPS-Based Pricing</p>
                  <p className="text-sm text-muted-foreground">One-time fee starting at $79 based on county population and rurality</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <WarningCircle className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">Monthly Subscription Required</p>
                  <p className="text-sm text-muted-foreground">$7.99/month minimum to maintain First Priority status</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <WarningCircle className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" weight="fill" />
                <div>
                  <p className="font-semibold text-foreground">Auto-Downgrade Risk</p>
                  <p className="text-sm text-muted-foreground">If subscription lapses, you're automatically moved to Second Priority</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <p className="text-sm font-semibold text-foreground mb-1">💡 Why Claim Now?</p>
                <p className="text-xs text-muted-foreground">
                  The first 300 get this completely free. After that, you'll pay hundreds or thousands over time. Don't miss out!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Claims */}
        {claimedZips.length > 0 && (
          <Card className="mb-16" style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl" style={{ color: 'var(--card-foreground)' }}>
                    Recent Claims
                  </CardTitle>
                  <CardDescription>
                    See who's already claimed their First Priority territories
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-lg font-bold">
                  {claimedZips.length} Total
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto">
                {claimedZips.slice(0, 12).map((claim, index) => {
                  const territory = territoryZips.find(t => t.zip === claim.zip);
                  return (
                    <motion.div
                      key={claim.zip}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="p-4 hover:shadow-lg transition-all border-primary/10" style={{ backgroundColor: 'var(--card)' }}>
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant={claim.priorityStatus === 'first_priority' ? 'default' : 'secondary'} className="text-xs">
                            {claim.priorityStatus === 'first_priority' ? 'First Priority' : 'Second Priority'}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">{claim.zip}</span>
                        </div>
                        {territory && (
                          <div>
                            <p className="font-semibold text-sm" style={{ color: 'var(--card-foreground)' }}>
                              {territory.city}, {territory.state}
                            </p>
                            <p className="text-xs text-muted-foreground">{territory.county} County</p>
                            {claim.claimedAt && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(claim.claimedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        )}
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Final CTA */}
        {!isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center"
          >
            <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 border-2 border-primary/30" style={{ backgroundColor: 'var(--card)' }}>
              <CardContent className="pt-12 pb-12">
                <Trophy className="w-16 h-16 mx-auto mb-6 text-primary" weight="fill" />
                <h3 className="text-3xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                  Don't Miss Your Chance
                </h3>
                <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Only <span className="font-bold text-primary text-2xl">{count}</span> spots left. Once they're gone, you'll pay monthly fees forever. Claim your free territory now before it's too late.
                </p>
                <PushableButton
                  size="lg"
                  onClick={handleClaimClick}
                  color="#008bf8"
                  className="text-lg px-12 py-6 shadow-xl"
                >
                  <ShieldCheck className="w-6 h-6 mr-2" weight="fill" />
                  Claim Your Free Territory
                  <ArrowRight className="w-6 h-6 ml-2" />
                </PushableButton>
                <p className="text-sm text-muted-foreground mt-4">
                  <Star className="w-4 h-4 inline mr-1" weight="fill" />
                  Free forever • No credit card required • Cancel anytime
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
