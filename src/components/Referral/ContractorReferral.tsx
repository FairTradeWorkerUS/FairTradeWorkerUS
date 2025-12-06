/**
 * Contractor Referral Program Component
 * 
 * Let contractors bring other contractors (network effect).
 * 
 * Rules:
 * - Every contractor gets a referral link
 * - When new contractor signs up and completes 5 jobs:
 *   - Referrer gets $100 bonus
 *   - New contractor gets $50 bonus
 * - Track referral chain (but don't pay beyond direct referral)
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Copy, Share2, Users, DollarSign, CheckCircle, Clock } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface Referral {
  id: string;
  contractorName: string;
  status: 'signed_up' | 'active' | 'bonus_paid';
  jobsCompleted: number;
  bonusPaid?: number;
  bonusPaidAt?: Date;
  signedUpAt: Date;
}

interface ContractorReferralProps {
  contractorId: string;
}

export function ContractorReferral({ contractorId }: ContractorReferralProps) {
  const [referralLink, setReferralLink] = useState('');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [totalEarned, setTotalEarned] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const featureEnabled = isEnabled('contractor_referral');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch(`/api/referrals/contractor?contractorId=${contractorId}`);
        if (response.ok) {
          const data = await response.json();
          setReferralLink(data.referralLink || '');
          setReferrals(data.referrals || []);
          setTotalEarned(data.totalEarned || 0);
        }
      } catch (error) {
        console.error('Error fetching referral data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [contractorId, featureEnabled]);

  if (!featureEnabled) {
    return null;
  }

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied!');
  };

  const shareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join FairTradeWorker',
          text: 'Check out this contractor platform!',
          url: referralLink,
        });
      } catch (error) {
        // User cancelled
      }
    } else {
      copyLink();
    }
  };

  const getStatusBadge = (status: Referral['status']) => {
    switch (status) {
      case 'bonus_paid':
        return (
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="w-3 h-3 mr-1" />
            Bonus Paid
          </Badge>
        );
      case 'active':
        return (
          <Badge className="bg-blue-100 text-blue-700">
            <Clock className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            Signed Up
          </Badge>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Invite Contractors
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Referral Link */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your Referral Link</label>
          <div className="flex gap-2">
            <Input
              value={referralLink}
              readOnly
              className="flex-1 font-mono text-sm"
            />
            <Button onClick={copyLink} variant="outline" size="sm">
              <Copy className="w-4 h-4" />
            </Button>
            <Button onClick={shareLink} variant="outline" size="sm">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Share this link with other contractors. You both earn bonuses when they complete 5 jobs!
          </p>
        </div>

        {/* Earnings Summary */}
        <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Earned</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalEarned.toFixed(2)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-green-600 opacity-50" />
          </div>
        </div>

        {/* Referrals List */}
        <div className="space-y-3">
          <h4 className="font-semibold text-sm">Your Referrals</h4>
          {referrals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No referrals yet</p>
              <p className="text-xs mt-1">Share your link to start earning!</p>
            </div>
          ) : (
            referrals.map((referral) => (
              <Card key={referral.id} className="border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="font-semibold">{referral.contractorName}</div>
                      <div className="text-sm text-gray-600 mt-1">
                        {referral.jobsCompleted} / 5 jobs completed
                      </div>
                    </div>
                    {getStatusBadge(referral.status)}
                  </div>
                  {referral.bonusPaid && (
                    <div className="mt-2 pt-2 border-t">
                      <div className="text-sm text-green-600 font-semibold">
                        ${referral.bonusPaid.toFixed(2)} bonus paid
                      </div>
                      {referral.bonusPaidAt && (
                        <div className="text-xs text-gray-500">
                          {new Date(referral.bonusPaidAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* How It Works */}
        <div className="pt-4 border-t">
          <h4 className="font-semibold text-sm mb-2">How It Works</h4>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Share your referral link with other contractors</li>
            <li>• When they sign up and complete 5 jobs with 4+ star average</li>
            <li>• You get $100 bonus, they get $50 bonus</li>
            <li>• Both must be active (completed job in last 60 days)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

