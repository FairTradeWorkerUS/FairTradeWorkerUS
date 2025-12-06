/**
 * Operator Communication Hub Component
 * 
 * Communication tools for operators with contractors and platform.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Users, Mail } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface CommHubProps {
  operatorId: string;
}

export function CommHub({ operatorId }: CommHubProps) {
  const featureEnabled = isEnabled('operator_communication_hub');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Communication Hub
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button variant="outline" className="w-full justify-start">
          <Users className="w-4 h-4 mr-2" />
          Message Contractors
        </Button>
        <Button variant="outline" className="w-full justify-start">
          <Mail className="w-4 h-4 mr-2" />
          Send Broadcast
        </Button>
        <Button variant="outline" className="w-full justify-start">
          <MessageSquare className="w-4 h-4 mr-2" />
          Operator Forum
        </Button>
      </CardContent>
    </Card>
  );
}

