import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  MapPin,
  Trophy,
  Users,
  TrendingUp
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface TerritoryCompetitiveAnalysisProps {
  territoryId?: string;
  location?: { state?: string; city?: string };
}

export function TerritoryCompetitiveAnalysis({
  territoryId,
  location
}: TerritoryCompetitiveAnalysisProps) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalysis();
  }, [territoryId, location]);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      let filteredJobs = allJobs;
      if (location?.state) {
        filteredJobs = filteredJobs.filter(j => j.location?.state === location.state);
      }
      if (location?.city) {
        filteredJobs = filteredJobs.filter(j => j.location?.city === location.city);
      }

      const totalJobs = filteredJobs.length;
      const activeContractors = new Set(filteredJobs.map(j => j.contractorId).filter((id): id is string => !!id)).size;
      const competitionLevel = activeContractors > 20 ? 'high' : activeContractors > 10 ? 'medium' : 'low';

      setAnalysis({
        totalJobs,
        activeContractors,
        competitionLevel,
        marketShare: 25, // Would calculate from actual data
        recommendations: [
          'Focus on underserved service categories',
          'Build relationships with top contractors',
          'Improve visibility in this territory'
        ]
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
          <Trophy className="w-5 h-5 text-primary" weight="duotone" />
          Territory Competitive Analysis
          <Badge variant={analysis.competitionLevel === 'high' ? 'destructive' : analysis.competitionLevel === 'medium' ? 'default' : 'secondary'}>
            {analysis.competitionLevel} competition
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Total Jobs</p>
            <p className="text-2xl font-bold">{analysis.totalJobs}</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Active Contractors</p>
            <p className="text-2xl font-bold">{analysis.activeContractors}</p>
          </div>
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <p className="text-xs text-muted-foreground mb-1">Market Share</p>
            <p className="text-2xl font-bold">{analysis.marketShare}%</p>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
          <ul className="space-y-1">
            {analysis.recommendations.map((rec: string, index: number) => (
              <li key={index} className="text-sm">{rec}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

