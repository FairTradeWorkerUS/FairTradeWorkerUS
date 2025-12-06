/**
 * Content Moderation Component
 * 
 * Ensure platform content meets guidelines.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface ContentModerationProps {
  isAdmin: boolean;
}

export function ContentModeration({ isAdmin }: ContentModerationProps) {
  const featureEnabled = isEnabled('content_moderation');

  if (!featureEnabled || !isAdmin) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          Content Moderation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No content pending review</p>
        </div>
      </CardContent>
    </Card>
  );
}

