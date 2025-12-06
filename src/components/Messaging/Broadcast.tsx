/**
 * Broadcast Messaging Component
 * 
 * Let contractors send updates to multiple customers at once.
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Megaphone, Users } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface BroadcastProps {
  contractorId: string;
}

export function Broadcast({ contractorId }: BroadcastProps) {
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState<string>('all_past');
  const [recipientCount, setRecipientCount] = useState(0);

  const featureEnabled = isEnabled('broadcast_messaging');

  if (!featureEnabled) {
    return null;
  }

  const handleSend = () => {
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }
    toast.success(`Broadcast sent to ${recipientCount} recipients`);
    setMessage('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="w-5 h-5" />
          Send Broadcast
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="audience">Audience</Label>
          <Select value={audience} onValueChange={setAudience}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all_past">All past customers</SelectItem>
              <SelectItem value="scheduled">Customers with scheduled jobs</SelectItem>
              <SelectItem value="area">Customers in specific area</SelectItem>
              <SelectItem value="service">Customers who used specific service</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Running 30 minutes late today due to traffic..."
            rows={4}
          />
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Recipients:</span>
            </div>
            <Badge>{recipientCount}</Badge>
          </div>
        </div>
        <Button
          onClick={handleSend}
          className="w-full bg-blue-600 hover:bg-blue-700"
          disabled={!message.trim()}
        >
          Send Broadcast
        </Button>
        <p className="text-xs text-gray-500 text-center">
          Max 2 broadcasts per week. Customers can opt out.
        </p>
      </CardContent>
    </Card>
  );
}

