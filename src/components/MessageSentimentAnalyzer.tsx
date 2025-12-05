import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChatCircle,
  Smiley,
  SmileySad,
  Warning,
  TrendUp,
  TrendDown,
  Sparkle,
  CheckCircle,
  ChartLine,
  Users,
  Calendar
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Message } from '@/lib/types';

interface MessageSentimentAnalyzerProps {
  conversationId?: string;
  userId?: string;
  timeRange?: '7d' | '30d' | '90d' | 'all';
}

interface SentimentScore {
  positive: number;
  neutral: number;
  negative: number;
  overall: number; // -1 to 1
}

interface MessageSentiment {
  messageId: string;
  message: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  score: number;
  keywords: string[];
  timestamp: Date;
}

interface SentimentAnalysis {
  overall: SentimentScore;
  trend: 'improving' | 'declining' | 'stable';
  messages: MessageSentiment[];
  conversations: {
    id: string;
    avgSentiment: number;
    messageCount: number;
  }[];
  insights: string[];
  recommendations: string[];
}

export function MessageSentimentAnalyzer({ 
  conversationId,
  userId,
  timeRange = '30d'
}: MessageSentimentAnalyzerProps) {
  const [analysis, setAnalysis] = useState<SentimentAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'messages' | 'trends' | 'insights'>('overview');

  useEffect(() => {
    loadSentimentData();
  }, [conversationId, userId, timeRange]);

  const analyzeSentiment = (text: string): { sentiment: 'positive' | 'neutral' | 'negative', score: number, keywords: string[] } => {
    const lowerText = text.toLowerCase();
    
    // Simple sentiment analysis based on keywords
    const positiveWords = ['great', 'excellent', 'thank', 'appreciate', 'love', 'perfect', 'amazing', 'wonderful', 'happy', 'pleased', 'satisfied', 'good', 'yes', 'awesome', 'fantastic'];
    const negativeWords = ['bad', 'terrible', 'horrible', 'disappointed', 'angry', 'frustrated', 'unhappy', 'poor', 'wrong', 'no', 'not', 'never', 'worst', 'awful', 'failed'];
    
    let positiveCount = 0;
    let negativeCount = 0;
    const keywords: string[] = [];
    
    positiveWords.forEach(word => {
      if (lowerText.includes(word)) {
        positiveCount++;
        keywords.push(word);
      }
    });
    
    negativeWords.forEach(word => {
      if (lowerText.includes(word)) {
        negativeCount++;
        keywords.push(word);
      }
    });
    
    const score = (positiveCount - negativeCount) / Math.max(text.split(' ').length, 1);
    
    let sentiment: 'positive' | 'neutral' | 'negative';
    if (score > 0.1) {
      sentiment = 'positive';
    } else if (score < -0.1) {
      sentiment = 'negative';
    } else {
      sentiment = 'neutral';
    }
    
    return { sentiment, score: Math.max(-1, Math.min(1, score)), keywords };
  };

  const loadSentimentData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allMessages = allJobs.flatMap(job => job.messages || []);
      
      // Filter messages
      let messages = allMessages;
      if (conversationId) {
        // Filter by jobId if conversationId is provided
        const job = allJobs.find(j => j.id === conversationId);
        messages = job ? (job.messages || []) : [];
      }
      if (userId) {
        messages = messages.filter(m => m.senderId === userId || m.recipientId === userId);
      }
      
      // Filter by time range
      const now = new Date();
      const daysAgo = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : Infinity;
      const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      messages = messages.filter(m => new Date(m.createdAt) >= cutoffDate);
      
      // Analyze sentiment for each message
      const messageSentiments: MessageSentiment[] = messages.map(msg => {
        const sentiment = analyzeSentiment(msg.content || '');
        return {
          messageId: msg.id,
          message: msg.content || '',
          sentiment: sentiment.sentiment,
          score: sentiment.score,
          keywords: sentiment.keywords,
          timestamp: new Date(msg.createdAt)
        };
      });
      
      // Calculate overall sentiment
      const positiveCount = messageSentiments.filter(m => m.sentiment === 'positive').length;
      const neutralCount = messageSentiments.filter(m => m.sentiment === 'neutral').length;
      const negativeCount = messageSentiments.filter(m => m.sentiment === 'negative').length;
      const total = messageSentiments.length;
      
      const overall: SentimentScore = {
        positive: total > 0 ? (positiveCount / total) * 100 : 0,
        neutral: total > 0 ? (neutralCount / total) * 100 : 0,
        negative: total > 0 ? (negativeCount / total) * 100 : 0,
        overall: total > 0
          ? messageSentiments.reduce((sum, m) => sum + m.score, 0) / total
          : 0
      };
      
      // Calculate trend (compare first half vs second half)
      const midPoint = Math.floor(messageSentiments.length / 2);
      const firstHalf = messageSentiments.slice(0, midPoint);
      const secondHalf = messageSentiments.slice(midPoint);
      
      const firstHalfAvg = firstHalf.length > 0
        ? firstHalf.reduce((sum, m) => sum + m.score, 0) / firstHalf.length
        : 0;
      const secondHalfAvg = secondHalf.length > 0
        ? secondHalf.reduce((sum, m) => sum + m.score, 0) / secondHalf.length
        : 0;
      
      let trend: 'improving' | 'declining' | 'stable' = 'stable';
      if (secondHalfAvg > firstHalfAvg + 0.1) {
        trend = 'improving';
      } else if (secondHalfAvg < firstHalfAvg - 0.1) {
        trend = 'declining';
      }
      
      // Analyze by conversation (grouped by jobId)
      const conversationMap = new Map<string, MessageSentiment[]>();
      messageSentiments.forEach(msg => {
        // Group by jobId instead of conversation
        const job = allJobs.find(j => j.messages?.some(m => m.id === msg.messageId));
        if (job) {
          if (!conversationMap.has(job.id)) {
            conversationMap.set(job.id, []);
          }
          conversationMap.get(job.id)!.push(msg);
        }
      });
      
      const conversations = Array.from(conversationMap.entries()).map(([id, msgs]) => ({
        id,
        avgSentiment: msgs.length > 0
          ? msgs.reduce((sum, m) => sum + m.score, 0) / msgs.length
          : 0,
        messageCount: msgs.length
      })).sort((a, b) => b.messageCount - a.messageCount);
      
      // Generate insights
      const insights: string[] = [];
      
      if (overall.positive > 60) {
        insights.push(`Strong positive sentiment: ${overall.positive.toFixed(0)}% of messages are positive`);
      } else if (overall.negative > 30) {
        insights.push(`Elevated negative sentiment: ${overall.negative.toFixed(0)}% of messages are negative - monitor closely`);
      }
      
      if (trend === 'improving') {
        insights.push('Sentiment is improving over time - communication quality is getting better');
      } else if (trend === 'declining') {
        insights.push('Sentiment is declining - review communication practices');
      }
      
      const negativeMessages = messageSentiments.filter(m => m.sentiment === 'negative');
      if (negativeMessages.length > 0) {
        const commonKeywords = new Map<string, number>();
        negativeMessages.forEach(msg => {
          msg.keywords.forEach(kw => {
            commonKeywords.set(kw, (commonKeywords.get(kw) || 0) + 1);
          });
        });
        const topKeyword = Array.from(commonKeywords.entries())
          .sort((a, b) => b[1] - a[1])[0];
        if (topKeyword) {
          insights.push(`Most common negative keyword: "${topKeyword[0]}" (${topKeyword[1]} occurrences)`);
        }
      }
      
      // Generate recommendations
      const recommendations: string[] = [];
      
      if (overall.negative > 25) {
        recommendations.push('High negative sentiment detected - implement customer satisfaction improvements');
        recommendations.push('Review negative messages to identify common issues');
      }
      
      if (trend === 'declining') {
        recommendations.push('Address declining sentiment trend immediately');
        recommendations.push('Consider communication training or process improvements');
      }
      
      if (overall.neutral > 70) {
        recommendations.push('High neutral sentiment - work on more engaging communication');
      }
      
      if (recommendations.length === 0) {
        recommendations.push('Sentiment looks healthy - continue current communication practices');
      }

      setAnalysis({
        overall,
        trend,
        messages: messageSentiments,
        conversations,
        insights,
        recommendations
      });
    } catch (error) {
      console.error('Failed to load sentiment data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChatCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No sentiment data available</p>
        </CardContent>
      </Card>
    );
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'negative': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <Smiley className="w-5 h-5 text-green-500" />;
      case 'negative': return <SmileySad className="w-5 h-5 text-red-500" />;
      default: return <ChatCircle className="w-5 h-5 text-yellow-500" />;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChatCircle className="w-5 h-5 text-primary" weight="duotone" />
          Message Sentiment Analyzer
          <Badge variant={analysis.overall.overall > 0.2 ? 'default' : analysis.overall.overall < -0.2 ? 'destructive' : 'secondary'}>
            {analysis.trend === 'improving' ? 'Improving' : analysis.trend === 'declining' ? 'Declining' : 'Stable'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Sentiment Score */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Overall Sentiment</p>
              <p className={`text-3xl font-bold ${analysis.overall.overall > 0.2 ? 'text-green-500' : analysis.overall.overall < -0.2 ? 'text-red-500' : 'text-yellow-500'}`}>
                {analysis.overall.overall > 0 ? '+' : ''}{analysis.overall.overall.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">(-1 to +1 scale)</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Positive</p>
              <p className="text-3xl font-bold text-green-500">{analysis.overall.positive.toFixed(0)}%</p>
              <Progress value={analysis.overall.positive} className="h-2 mt-1" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Neutral</p>
              <p className="text-3xl font-bold text-yellow-500">{analysis.overall.neutral.toFixed(0)}%</p>
              <Progress value={analysis.overall.neutral} className="h-2 mt-1" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Negative</p>
              <p className="text-3xl font-bold text-red-500">{analysis.overall.negative.toFixed(0)}%</p>
              <Progress value={analysis.overall.negative} className="h-2 mt-1" />
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Sentiment Distribution */}
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <h4 className="text-sm font-semibold mb-3">Sentiment Distribution</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm flex items-center gap-2">
                      <Smiley className="w-4 h-4 text-green-500" />
                      Positive
                    </span>
                    <span className="text-sm font-semibold">{analysis.overall.positive.toFixed(1)}%</span>
                  </div>
                  <Progress value={analysis.overall.positive} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm flex items-center gap-2">
                      <ChatCircle className="w-4 h-4 text-yellow-500" />
                      Neutral
                    </span>
                    <span className="text-sm font-semibold">{analysis.overall.neutral.toFixed(1)}%</span>
                  </div>
                  <Progress value={analysis.overall.neutral} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm flex items-center gap-2">
                      <SmileySad className="w-4 h-4 text-red-500" />
                      Negative
                    </span>
                    <span className="text-sm font-semibold">{analysis.overall.negative.toFixed(1)}%</span>
                  </div>
                  <Progress value={analysis.overall.negative} className="h-2" />
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {analysis.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {analysis.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="messages" className="space-y-4 mt-6">
            {analysis.messages.slice(0, 20).map((msg, index) => (
              <div key={index} className={`p-4 rounded-lg border-2 ${getSentimentColor(msg.sentiment)}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getSentimentIcon(msg.sentiment)}
                    <Badge variant={msg.sentiment === 'positive' ? 'default' : msg.sentiment === 'negative' ? 'destructive' : 'secondary'}>
                      {msg.sentiment}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(msg.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm mb-2">{msg.message.substring(0, 200)}...</p>
                {msg.keywords.length > 0 && (
                  <div className="flex items-center gap-1 flex-wrap">
                    {msg.keywords.slice(0, 5).map((keyword, kIndex) => (
                      <Badge key={kIndex} variant="outline" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </TabsContent>

          <TabsContent value="trends" className="space-y-4 mt-6">
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <h4 className="text-sm font-semibold mb-3">Sentiment Trend</h4>
              <div className="flex items-center gap-4">
                {analysis.trend === 'improving' ? (
                  <TrendUp className="w-8 h-8 text-green-500" />
                ) : analysis.trend === 'declining' ? (
                  <TrendDown className="w-8 h-8 text-red-500" />
                ) : (
                  <ChartLine className="w-8 h-8 text-yellow-500" />
                )}
                <div>
                  <p className="font-semibold capitalize">{analysis.trend}</p>
                  <p className="text-xs text-muted-foreground">Overall sentiment trend</p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {analysis.insights.length > 0 ? (
              <div className="space-y-2">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Sparkle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <ChatCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Not enough data to generate insights</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

