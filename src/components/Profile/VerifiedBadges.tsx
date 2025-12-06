/**
 * Verified Identity Badges Component
 * 
 * Show homeowners which contractors have verified credentials.
 * 
 * Rules:
 * - ID Verified: Government ID matched to profile
 * - License Verified: State contractor license confirmed
 * - Insurance Verified: $1M+ liability insurance confirmed
 * - Background Check: Passed background screening
 */

import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Info, Shield, FileText, UserCheck } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

export type BadgeType = 'id' | 'license' | 'insurance' | 'background';

export interface VerificationBadge {
  type: BadgeType;
  verifiedAt: Date;
  expiresAt?: Date;
  verifiedBy?: string;
}

interface VerifiedBadgesProps {
  contractorId: string;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const badgeConfig: Record<BadgeType, { label: string; icon: typeof CheckCircle; color: string }> = {
  id: { label: 'ID Verified', icon: UserCheck, color: 'bg-blue-100 text-blue-700' },
  license: { label: 'License Verified', icon: FileText, color: 'bg-green-100 text-green-700' },
  insurance: { label: 'Insurance Verified', icon: Shield, color: 'bg-purple-100 text-purple-700' },
  background: { label: 'Background Check', icon: CheckCircle, color: 'bg-orange-100 text-orange-700' },
};

export function VerifiedBadges({
  contractorId,
  showDetails = false,
  size = 'md',
}: VerifiedBadgesProps) {
  const [badges, setBadges] = useState<VerificationBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const featureEnabled = isEnabled('verified_badges');

  useEffect(() => {
    if (!featureEnabled) {
      setIsLoading(false);
      return;
    }

    const fetchBadges = async () => {
      try {
        const response = await fetch(`/api/verification/badges?contractorId=${contractorId}`);
        if (response.ok) {
          const data = await response.json();
          setBadges(data.badges || []);
        }
      } catch (error) {
        console.error('Error fetching badges:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBadges();
  }, [contractorId, featureEnabled]);

  if (!featureEnabled || isLoading || badges.length === 0) {
    return null;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {badges.map((badge) => {
        const config = badgeConfig[badge.type];
        const Icon = config.icon;
        const isExpired = badge.expiresAt && new Date(badge.expiresAt) < new Date();

        return (
          <div key={badge.type} className="relative group">
            <Badge
              className={`${config.color} ${sizeClasses[size]} flex items-center gap-1`}
            >
              <Icon className="w-3 h-3" />
              {config.label}
            </Badge>
            {showDetails && (
              <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-10">
                <div className="bg-gray-900 text-white text-xs rounded-lg p-2 shadow-lg whitespace-nowrap">
                  <div>Verified: {new Date(badge.verifiedAt).toLocaleDateString()}</div>
                  {badge.expiresAt && (
                    <div className={isExpired ? 'text-red-300' : ''}>
                      {isExpired ? 'Expired: ' : 'Expires: '}
                      {new Date(badge.expiresAt).toLocaleDateString()}
                    </div>
                  )}
                  {badge.verifiedBy && (
                    <div className="text-gray-400">By: {badge.verifiedBy}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

