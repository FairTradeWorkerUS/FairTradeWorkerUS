import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Robot,
  Envelope,
  CheckCircle,
  Clock
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dataStore } from '@/lib/store';

interface AutomatedMessagingProps {
  userId?: string;
}

export function AutomatedMessaging({
  userId
}: AutomatedMessagingProps) {
  const [automation, setAutomation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAutomation();
  }, [userId]);

  const loadAutomation = async () => {
    setLoading(true);
    try {
      // Simulate automation data
      setAutomation({
        activeRules: 5,
        messagesSent: 120,
        successRate: 95,
        rules: [
          { name: 'Welcome Message', enabled: true, trigger: 'New job posted' },
          { name: 'Bid Received', enabled: true, trigger: 'Bid submitted' },
          { name: 'Job Completed', enabled: true, trigger: 'Job status changed' }
        ]
      });
    } catch (error) {
      console.error('Failed to load automation:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !automation) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Robot className="w-5 h-5 text-primary" weight="duotone" />
          Automated Messaging
          <Badge variant="secondary">{automation.activeRules} active rules</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Messages Sent</p>
            <p className="text-2xl font-bold">{automation.messagesSent}</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Success Rate</p>
            <p className="text-2xl font-bold">{automation.successRate}%</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Active Rules</p>
            <p className="text-2xl font-bold">{automation.activeRules}</p>
          </div>
        </div>
        <div className="space-y-2">
          {automation.rules.map((rule: any, index: number) => (
            <div key={index} className="p-3 rounded-lg bg-background/50 border border-border/50 flex items-center justify-between">
              <div>
                <p className="font-semibold">{rule.name}</p>
                <p className="text-xs text-muted-foreground">{rule.trigger}</p>
              </div>
              <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                {rule.enabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

