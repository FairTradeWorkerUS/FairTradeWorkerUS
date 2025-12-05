import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, Smiley, SmileySad } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';

export function AISentimentAnalysis() {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allMessages = allJobs.flatMap(job => job.messages || []);
      
      // Simulate sentiment analysis
      const totalMessages = allMessages.length;
      const positive = Math.floor(totalMessages * 0.65);
      const neutral = Math.floor(totalMessages * 0.25);
      const negative = totalMessages - positive - neutral;

      const overallSentiment = (positive / totalMessages) * 100;

      setAnalysis({
        overallSentiment,
        positive,
        neutral,
        negative,
        total: totalMessages
      });
    } catch (error) {
      console.error('Failed to load analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analysis) {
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
          AI Sentiment Analysis
          <Badge variant={analysis.overallSentiment > 70 ? 'default' : 'secondary'}>
            {analysis.overallSentiment.toFixed(0)}% positive
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-xs text-muted-foreground mb-1">Positive</p>
                <p className="text-2xl font-bold text-green-600">{analysis.positive}</p>
              </div>
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-xs text-muted-foreground mb-1">Neutral</p>
                <p className="text-2xl font-bold text-yellow-600">{analysis.neutral}</p>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-xs text-muted-foreground mb-1">Negative</p>
                <p className="text-2xl font-bold text-red-600">{analysis.negative}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

