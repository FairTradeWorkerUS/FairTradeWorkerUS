import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import {
  ChatCircle,
  Clock,
  TrendUp,
  Users,
  CheckCircle,
  Calendar,
  ChartBar,
  Sparkle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { format, differenceInHours, differenceInDays } from 'date-fns';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
  timestamp?: Date;
}

interface Conversation {
  id: number;
  name: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  avatar: string;
  online: boolean;
  messages?: Message[];
}

interface ConversationAnalyticsProps {
  conversations: Conversation[];
  messages: Record<number, Message[]>;
  userId: string;
}

export function ConversationAnalytics({ conversations, messages, userId }: ConversationAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const analytics = useMemo(() => {
    const now = new Date();
    const rangeDays = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : Infinity;
    const cutoffDate = new Date(now.getTime() - rangeDays * 24 * 60 * 60 * 1000);

    // Filter conversations and messages by time range
    const activeConversations = conversations.filter(conv => {
      // Filter by last activity
      return true; // Simplified for demo
    });

    const allMessages = Object.values(messages).flat();
    const filteredMessages = allMessages.filter(msg => {
      if (!msg.timestamp) return true;
      return new Date(msg.timestamp) >= cutoffDate;
    });

    const myMessages = filteredMessages.filter(msg => msg.sender === 'me');
    const theirMessages = filteredMessages.filter(msg => msg.sender === 'them');

    // Calculate response time (average)
    let totalResponseTime = 0;
    let responseCount = 0;

    // Calculate conversation metrics
    const avgMessagesPerConversation = activeConversations.length > 0
      ? filteredMessages.length / activeConversations.length
      : 0;

    const responseRate = theirMessages.length > 0
      ? (myMessages.length / theirMessages.length) * 100
      : 0;

    const unreadCount = conversations.reduce((sum, conv) => sum + conv.unread, 0);
    const unreadPercentage = conversations.length > 0
      ? (unreadCount / conversations.length) * 100
      : 0;

    // Activity by day of week
    const activityByDay: Record<string, number> = {
      'Monday': 0,
      'Tuesday': 0,
      'Wednesday': 0,
      'Thursday': 0,
      'Friday': 0,
      'Saturday': 0,
      'Sunday': 0
    };

    filteredMessages.forEach(msg => {
      if (msg.timestamp) {
        const day = format(new Date(msg.timestamp), 'EEEE');
        activityByDay[day] = (activityByDay[day] || 0) + 1;
      }
    });

    const mostActiveDay = Object.entries(activityByDay).reduce((a, b) =>
      activityByDay[a[0]] > activityByDay[b[0]] ? a : b
    )[0];

    return {
      totalConversations: activeConversations.length,
      totalMessages: filteredMessages.length,
      myMessages: myMessages.length,
      theirMessages: theirMessages.length,
      avgMessagesPerConversation: Math.round(avgMessagesPerConversation * 10) / 10,
      responseRate: Math.round(responseRate * 10) / 10,
      unreadCount,
      unreadPercentage: Math.round(unreadPercentage * 10) / 10,
      avgResponseTime: responseCount > 0 ? Math.round(totalResponseTime / responseCount) : 0,
      mostActiveDay,
      activityByDay
    };
  }, [conversations, messages, timeRange]);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Conversations</span>
              <ChatCircle className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{analytics.totalConversations}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <span>Active chats</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Messages</span>
              <ChatCircle className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-3xl font-bold">{analytics.totalMessages}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <span>Last {timeRange === '7d' ? '7 days' : timeRange === '30d' ? '30 days' : timeRange === '90d' ? '90 days' : 'all time'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Response Rate</span>
              <TrendUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold">{analytics.responseRate}%</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <span>Your messages</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Unread</span>
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold">{analytics.unreadCount}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <span>{analytics.unreadPercentage}% of conversations</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="text-lg">Message Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Your Messages</span>
                    <span className="font-semibold">{analytics.myMessages}</span>
                  </div>
                  <Progress
                    value={(analytics.myMessages / Math.max(1, analytics.totalMessages)) * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Their Messages</span>
                    <span className="font-semibold">{analytics.theirMessages}</span>
                  </div>
                  <Progress
                    value={(analytics.theirMessages / Math.max(1, analytics.totalMessages)) * 100}
                    className="h-2"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-0">
              <CardHeader>
                <CardTitle className="text-lg">Average Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Messages per Conversation</span>
                  <span className="font-semibold">{analytics.avgMessagesPerConversation}</span>
                </div>
                {analytics.unreadCount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Unread Percentage</span>
                    <span className="font-semibold">{analytics.unreadPercentage}%</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-lg">Activity by Day</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(analytics.activityByDay).map(([day, count]) => (
                  <div key={day} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{day}</span>
                    <div className="flex items-center gap-3 flex-1 mx-4">
                      <Progress value={(count / Math.max(1, Math.max(...Object.values(analytics.activityByDay)))) * 100} className="h-2 flex-1" />
                      <span className="text-sm text-muted-foreground w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
              {analytics.mostActiveDay && (
                <div className="mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <div className="flex items-center gap-2">
                    <Sparkle className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">
                      Most active day: {analytics.mostActiveDay}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="text-lg">Communication Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analytics.responseRate > 80 && (
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">
                        Excellent Response Rate
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-500">
                        You're maintaining great communication with {analytics.responseRate}% response rate. Keep it up!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {analytics.unreadCount > 0 && (
                <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div className="flex items-start gap-2">
                    <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400 mb-1">
                        Unread Messages
                      </p>
                      <p className="text-xs text-yellow-600 dark:text-yellow-500">
                        You have {analytics.unreadCount} unread message{analytics.unreadCount > 1 ? 's' : ''} across your conversations.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {analytics.avgMessagesPerConversation > 10 && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-start gap-2">
                    <ChartBar className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">
                        Active Conversations
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-500">
                        Your conversations average {analytics.avgMessagesPerConversation} messages each, showing strong engagement.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

