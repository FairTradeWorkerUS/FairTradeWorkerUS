/**
 * Video Consultation Component
 * 
 * Video calls for remote estimates and consultations.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, Camera, Share2, PhoneOff } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface VideoConsultProps {
  threadId: string;
  onStartCall: () => void;
  onEndCall: () => void;
  isCallActive?: boolean;
}

export function VideoConsult({
  threadId,
  onStartCall,
  onEndCall,
  isCallActive = false,
}: VideoConsultProps) {
  const featureEnabled = isEnabled('video_consultation');

  if (!featureEnabled) {
    return null;
  }

  if (isCallActive) {
    return (
      <Card className="border-2 border-green-200 bg-green-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-green-600" />
              <span className="font-semibold">Video Call Active</span>
            </div>
            <Badge className="bg-green-600">Live</Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photo
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Screen
            </Button>
            <Button
              onClick={onEndCall}
              variant="destructive"
              size="sm"
            >
              <PhoneOff className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Button
      onClick={onStartCall}
      variant="outline"
      className="w-full"
    >
      <Video className="w-4 h-4 mr-2" />
      Start Video Call
    </Button>
  );
}

