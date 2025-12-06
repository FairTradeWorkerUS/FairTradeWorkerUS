/**
 * Support Ticket System Component
 * 
 * Efficient customer support management.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Ticket, Plus } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface SupportTicketsProps {
  isAdmin?: boolean;
  userId?: string;
}

export function SupportTickets({ isAdmin = false, userId }: SupportTicketsProps) {
  const featureEnabled = isEnabled('support_ticket_system');

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5" />
            Support Tickets
          </CardTitle>
          {!isAdmin && (
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Ticket
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-gray-500">
          <Ticket className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No tickets</p>
        </div>
      </CardContent>
    </Card>
  );
}

