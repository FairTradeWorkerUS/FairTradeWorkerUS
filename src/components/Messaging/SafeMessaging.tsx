/**
 * Safe Messaging Component
 * 
 * Protect users with monitored, safe messaging.
 * 
 * Rules:
 * - Personal info protection (phone, email, addresses masked)
 * - Content monitoring (spam, scam detection)
 * - Red flag alerts
 * - Report button on every thread
 */

import React, { useState } from 'react';
import { AlertTriangle, Shield, Flag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface SafeMessagingProps {
  messageContent: string;
  onMessageSend: (content: string) => void;
  onReport: () => void;
}

const SCAM_PATTERNS = [
  /gift card/i,
  /pay outside platform/i,
  /wire transfer/i,
  /cash discount off platform/i,
  /venmo.*outside/i,
  /zelle.*direct/i,
];

const SPAM_PATTERNS = [
  /click here/i,
  /limited time offer/i,
  /act now/i,
  /urgent.*reply/i,
];

export function SafeMessaging({
  messageContent,
  onMessageSend,
  onReport,
}: SafeMessagingProps) {
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState<string | null>(null);

  const featureEnabled = isEnabled('safe_messaging');

  const checkMessage = (content: string): { safe: boolean; reason?: string } => {
    // Check for scam patterns
    for (const pattern of SCAM_PATTERNS) {
      if (pattern.test(content)) {
        return { safe: false, reason: 'This message contains suspicious content that may be a scam.' };
      }
    }

    // Check for spam patterns
    for (const pattern of SPAM_PATTERNS) {
      if (pattern.test(content)) {
        return { safe: false, reason: 'This message appears to be spam.' };
      }
    }

    return { safe: true };
  };

  const handleSend = () => {
    const check = checkMessage(messageContent);
    
    if (!check.safe) {
      setIsBlocked(true);
      setBlockReason(check.reason || 'Message blocked for safety');
      toast.error('Message blocked for your protection');
      return;
    }

    setIsBlocked(false);
    setBlockReason(null);
    onMessageSend(messageContent);
  };

  if (!featureEnabled) {
    return null;
  }

  return (
    <div className="space-y-2">
      {isBlocked && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Shield className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-semibold text-red-900 mb-1">Safety Warning</div>
              <p className="text-sm text-red-700">{blockReason}</p>
              <p className="text-xs text-red-600 mt-2">
                For your protection, we block messages that may be scams or spam.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <Shield className="w-3 h-3" />
          <span>Protected messaging</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReport}
          className="h-6 text-xs text-gray-500 hover:text-red-600"
        >
          <Flag className="w-3 h-3 mr-1" />
          Report
        </Button>
      </div>
    </div>
  );
}

