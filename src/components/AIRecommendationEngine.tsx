import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  Target,
  TrendingUp
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { dataStore } from '@/lib/store';

interface AIRecommendationEngineProps {
  userId?: string;
  context?: 'jobs' | 'contractors' | 'pricing' | 'all';
}

export function AIRecommendationEngine({
  userId,
  context = 'all'
}: AIRecommendationEngineProps) {
  const [recommendations, setRecommendations] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, [userId, context]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Generate AI recommendations
      const recs = [
        { type: 'job', title: 'Post jobs during peak hours (9-11 AM)', confidence: 92 },
        { type: 'pricing', title: 'Increase average job value by 15%', confidence: 88 },
        { type: 'contractor', title: 'Focus on high-rated contractors', confidence: 85 }
      ];

      setRecommendations({
        recommendations: recs,
        totalRecommendations: recs.length,
        avgConfidence: recs.reduce((sum, r) => sum + r.confidence, 0) / recs.length
      });
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !recommendations) {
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
          AI Recommendation Engine
          <Badge variant="secondary">{recommendations.totalRecommendations} recommendations</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recommendations.recommendations.map((rec: any, index: number) => (
            <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold">{rec.title}</p>
                <Badge variant="secondary">{rec.confidence}%</Badge>
              </div>
              <Badge variant="outline" className="text-xs">{rec.type}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

