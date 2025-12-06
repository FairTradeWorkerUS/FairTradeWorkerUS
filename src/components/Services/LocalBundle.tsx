/**
 * Local Service Bundles Component
 * 
 * Let homeowners book multiple related services at once (and save).
 */

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, Plus } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface LocalBundleProps {
  initialService: string;
  onAddService: (service: string) => void;
}

export function LocalBundle({ initialService, onAddService }: LocalBundleProps) {
  const featureEnabled = isEnabled('local_service_bundles');
  if (!featureEnabled) return null;

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Package className="w-5 h-5 text-blue-600" />
          <span className="font-semibold">Complete Your Project</span>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          Add related services and save 5% on your bundle
        </p>
        <Button variant="outline" size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </CardContent>
    </Card>
  );
}

