/**
 * Safety Check-In System Component
 * 
 * Safety features for contractors working in homes.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, CheckCircle, AlertTriangle, Shield } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface CheckInSystemProps {
  jobId: string;
  jobAddress: string;
  onCheckIn: () => Promise<void>;
  onCheckOut: () => Promise<void>;
  onEmergency: () => Promise<void>;
}

export function CheckInSystem({
  jobId,
  jobAddress,
  onCheckIn,
  onCheckOut,
  onEmergency,
}: CheckInSystemProps) {
  const [checkedIn, setCheckedIn] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const featureEnabled = isEnabled('safety_checkin');

  const handleCheckIn = async () => {
    setIsProcessing(true);
    try {
      await onCheckIn();
      setCheckedIn(true);
      toast.success('Checked in safely');
    } catch (error) {
      toast.error('Failed to check in');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckOut = async () => {
    setIsProcessing(true);
    try {
      await onCheckOut();
      setCheckedIn(false);
      toast.success('Checked out');
    } catch (error) {
      toast.error('Failed to check out');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEmergency = async () => {
    if (confirm('Are you sure you need emergency assistance?')) {
      await onEmergency();
      toast.error('Emergency assistance requested');
    }
  };

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card className="border-2 border-blue-200">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span className="font-semibold">Safety Check-In</span>
          </div>
          {checkedIn && (
            <Badge className="bg-green-600">
              <CheckCircle className="w-3 h-3 mr-1" />
              Checked In
            </Badge>
          )}
        </div>

        <div className="text-sm text-gray-600">
          <MapPin className="w-4 h-4 inline mr-1" />
          {jobAddress}
        </div>

        <div className="flex gap-2">
          {!checkedIn ? (
            <Button
              onClick={handleCheckIn}
              disabled={isProcessing}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Check In
            </Button>
          ) : (
            <Button
              onClick={handleCheckOut}
              disabled={isProcessing}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Check Out
            </Button>
          )}
        </div>

        <Button
          onClick={handleEmergency}
          variant="destructive"
          className="w-full"
        >
          <AlertTriangle className="w-4 h-4 mr-2" />
          Emergency Assistance
        </Button>
      </CardContent>
    </Card>
  );
}

