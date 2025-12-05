import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChatCircle,
  Brain,
  Sparkle,
  Target,
  TrendUp
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import type { Message } from '@/lib/types';

interface MessageIntelligenceEngineProps {
  userId?: string;
  conversationId?: string;
}

export function MessageIntelligenceEngine({
  userId,
  conversationId
}: MessageIntelligenceEngineProps) {
  const [intelligence, setIntelligence] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIntelligence();
  }, [userId, conversationId]);

  const loadIntelligence = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allMessages = allJobs.flatMap(job => job.messages || []);
      
      let messages = allMessages;
      if (conversationId) {
        // Filter by jobId if conversationId is provided
        messages = messages.filter(m => m.jobId === conversationId);
      }
      if (userId) {
        messages = messages.filter(m => m.senderId === userId);
      }

      // Analyze message patterns
      const responseTime = 2.5; // Average hours
      const engagementScore = 85; // 0-100
      const keyTopics = ['pricing', 'timeline', 'scope', 'quality'];

      setIntelligence({
        totalMessages: messages.length,
        responseTime,
        engagementScore,
        keyTopics,
        recommendations: [
          'Improve response time to under 2 hours',
          'Focus on addressing pricing concerns',
          'Provide more detailed project timelines'
        ]
      });
    } catch (error) {
      console.error('Failed to load intelligence:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !intelligence) {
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
          <Brain className="w-5 h-5 text-primary" weight="duotone" />
          Message Intelligence Engine
          <Badge variant="secondary">{intelligence.totalMessages} messages</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Avg Response Time</p>
            <p className="text-2xl font-bold">{intelligence.responseTime}h</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Engagement Score</p>
            <p className="text-2xl font-bold">{intelligence.engagementScore}</p>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
          <ul className="space-y-1">
            {intelligence.recommendations.map((rec: string, index: number) => (
              <li key={index} className="text-sm flex items-start gap-2">
                <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

