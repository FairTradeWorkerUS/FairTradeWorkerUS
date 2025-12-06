/**
 * Review Authenticity Badge Component
 * 
 * Show which reviews are from verified completed jobs (fight fake reviews).
 * 
 * Rules:
 * - Verified Purchase: Review from completed, paid job on platform
 * - Photo Included: Review includes homeowner-uploaded photos
 * - Detailed: Review is 100+ characters with specifics
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Camera, FileText } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface AuthenticityBadgeProps {
  verifiedPurchase: boolean;
  hasPhoto: boolean;
  isDetailed: boolean;
  size?: 'sm' | 'md';
}

export function AuthenticityBadge({
  verifiedPurchase,
  hasPhoto,
  isDetailed,
  size = 'sm',
}: AuthenticityBadgeProps) {
  const featureEnabled = isEnabled('review_authenticity');

  if (!featureEnabled) {
    return null;
  }

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <div className="flex flex-wrap items-center gap-1">
      {verifiedPurchase && (
        <Badge className={`bg-green-100 text-green-700 ${sizeClasses} flex items-center gap-1`}>
          <CheckCircle className="w-3 h-3" />
          Verified Purchase
        </Badge>
      )}
      {hasPhoto && (
        <Badge className={`bg-blue-100 text-blue-700 ${sizeClasses} flex items-center gap-1`}>
          <Camera className="w-3 h-3" />
          Photo Included
        </Badge>
      )}
      {isDetailed && (
        <Badge className={`bg-purple-100 text-purple-700 ${sizeClasses} flex items-center gap-1`}>
          <FileText className="w-3 h-3" />
          Detailed
        </Badge>
      )}
    </div>
  );
}

