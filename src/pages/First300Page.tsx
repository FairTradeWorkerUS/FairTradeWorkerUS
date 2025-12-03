// FIRST 300: Main launch page with countdown and claimed zips map
'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CheckCircle, WarningCircle, Clock } from '@phosphor-icons/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { First300Counter } from '@/components/First300Counter';
import { getFirst300Count, getFirst300ClaimedZips, FIRST_300_TOTAL, type First300Claim } from '@/lib/first300';
import { territoryZips } from '@/lib/territory-data';
import { toast } from 'sonner';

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
    // Refresh every 30 seconds (reduced from 8s to improve performance)
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleClaimClick = () => {
    // Navigate to territories page
    window.location.href = '/#territories';
  };

  // Memoize computed values for performance
  const territoriesClaimed = useMemo(() => FIRST_300_TOTAL - (count || 0), [count]);
  const statesCovered = useMemo(() => new Set(claimedZips.map(z => z.zip.substring(0, 2))).size, [claimedZips]);
  const isComplete = useMemo(() => count !== null && count <= 0, [count]);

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
      <div className="container max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="text-4xl md:text-6xl font-black tracking-tight mb-4"
            style={{ color: 'var(--card-foreground)' }}
          >
            First Priority Launch
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15, delay: 0.05 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            The first 300 operators get First Priority on every lead in their county — forever free.
            After that, pricing is FIPS-based and highly competitive (starting at $79 one-time + $7.99/month).
          </motion.p>
        </div>

        {/* Countdown Counter */}
        <div className="mb-8">
          <First300Counter />
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: 'var(--card-foreground)' }}>
                <Clock className="w-5 h-5 text-primary" weight="duotone" />
                Spots Remaining
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-primary">
                {count !== null ? count : '—'}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {isComplete ? 'First Priority spots are full' : 'First Priority spots available'}
              </p>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: 'var(--card-foreground)' }}>
                <CheckCircle className="w-5 h-5 text-green-600" weight="duotone" />
                Territories Claimed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-green-600">
                {territoriesClaimed}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                First Priority territories active
              </p>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: 'var(--card-foreground)' }}>
                <MapPin className="w-5 h-5 text-blue-600" weight="duotone" />
                Coverage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-blue-600">
                {statesCovered}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                States with First Priority territories
              </p>
            </CardContent>
          </Card>
        </div>

        {/* List View of Claimed Territories */}
        <Card className="mb-12" style={{ backgroundColor: 'var(--card)' }}>
          <CardHeader>
            <CardTitle style={{ color: 'var(--card-foreground)' }}>First Priority Territories</CardTitle>
            <CardDescription>
              List of all claimed First Priority territories across the US
            </CardDescription>
          </CardHeader>
          <CardContent>
            {claimedZips.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No territories claimed yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto">
                {claimedZips.map((claim, index) => {
                  const territory = territoryZips.find(t => t.zip === claim.zip);
                  return (
                    <motion.div
                      key={claim.zip}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15, delay: index * 0.01 }}
                      style={{ willChange: 'opacity' }}
                    >
                      <Card 
                        className="p-4 hover:shadow-md transition-shadow duration-200"
                        style={{ backgroundColor: 'var(--card)' }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant={claim.priorityStatus === 'first_priority' ? 'default' : 'secondary'}>
                                {claim.priorityStatus === 'first_priority' ? 'First Priority' : 'Second Priority'}
                              </Badge>
                              <span className="font-mono text-sm text-muted-foreground">{claim.zip}</span>
                            </div>
                            {territory && (
                              <div>
                                <p className="font-semibold" style={{ color: 'var(--card-foreground)' }}>
                                  {territory.city}, {territory.state}
                                </p>
                                <p className="text-sm text-muted-foreground">{territory.county} County</p>
                              </div>
                            )}
                            {claim.claimedAt && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Claimed {new Date(claim.claimedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* CTA Section */}
        {!isComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="text-center"
          >
            <Card 
              className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20"
              style={{ backgroundColor: 'var(--card)' }}
            >
              <CardContent className="pt-6">
                <h3 className="text-2xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                  Claim Your First Priority Spot Now
                </h3>
                <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Only {count} spots left nationwide. Claim your county below before your competitor gets first dibs forever.
                </p>
                <PushableButton
                  size="lg"
                  onClick={handleClaimClick}
                  color="#008bf8"
                  className="text-lg px-8 py-6"
                >
                  Claim First Priority →
                </PushableButton>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Pricing Info */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <CardTitle style={{ color: 'var(--card-foreground)' }}>First 300 Operators</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" weight="duotone" />
                  <span className="text-muted-foreground">First Priority on every lead in your county</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" weight="duotone" />
                  <span className="text-muted-foreground">Forever free — no monthly fees</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" weight="duotone" />
                  <span className="text-muted-foreground">Exclusive access before Second Priority operators</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }}>
            <CardHeader>
              <CardTitle style={{ color: 'var(--card-foreground)' }}>After First 300</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <WarningCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" weight="duotone" />
                  <span className="text-muted-foreground">FIPS-based pricing (starting at $79 one-time)</span>
                </li>
                <li className="flex items-start gap-2">
                  <WarningCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" weight="duotone" />
                  <span className="text-muted-foreground">Monthly fee starting at $6.99/month to maintain First Priority status</span>
                </li>
                <li className="flex items-start gap-2">
                  <WarningCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" weight="duotone" />
                  <span className="text-muted-foreground">If subscription lapses → automatically downgraded to Second Priority</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
