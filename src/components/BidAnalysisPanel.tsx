import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChartBar,
  TrendUp,
  TrendDown,
  Target,
  CurrencyDollar,
  Users,
  Clock,
  CheckCircle,
  Warning,
  Lightbulb,
  Sparkle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, Bid } from '@/lib/types';

interface BidAnalysisPanelProps {
  jobId: string;
  contractorId?: string;
}

interface BidAnalysis {
  totalBids: number;
  averageBid: number;
  medianBid: number;
  lowestBid: number;
  highestBid: number;
  bidSpread: number;
  competitionLevel: 'low' | 'medium' | 'high';
  marketPosition?: 'lowest' | 'below_avg' | 'average' | 'above_avg' | 'highest';
  recommendations: string[];
  winningChance: number;
}

export function BidAnalysisPanel({ jobId, contractorId }: BidAnalysisPanelProps) {
  const [analysis, setAnalysis] = useState<BidAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState<Job | null>(null);

  useEffect(() => {
    loadBidAnalysis();
  }, [jobId, contractorId]);

  const loadBidAnalysis = async () => {
    setLoading(true);
    try {
      const jobs = await dataStore.getJobs();
      const foundJob = jobs.find(j => j.id === jobId);
      
      if (!foundJob) return;
      
      setJob(foundJob);
      const bids = foundJob.bids || [];

      if (bids.length === 0) {
        setAnalysis({
          totalBids: 0,
          averageBid: 0,
          medianBid: 0,
          lowestBid: 0,
          highestBid: 0,
          bidSpread: 0,
          competitionLevel: 'low',
          recommendations: ['No bids yet - You could be the first!'],
          winningChance: 100
        });
        return;
      }

      const bidAmounts = bids.map(b => b.amount || 0).filter(a => a > 0);
      const sortedBids = [...bidAmounts].sort((a, b) => a - b);

      const averageBid = bidAmounts.reduce((sum, b) => sum + b, 0) / bidAmounts.length;
      const medianBid = sortedBids.length % 2 === 0
        ? (sortedBids[sortedBids.length / 2 - 1] + sortedBids[sortedBids.length / 2]) / 2
        : sortedBids[Math.floor(sortedBids.length / 2)];
      const lowestBid = Math.min(...bidAmounts);
      const highestBid = Math.max(...bidAmounts);
      const bidSpread = highestBid - lowestBid;

      const competitionLevel = bids.length <= 2 ? 'low' : bids.length <= 5 ? 'medium' : 'high';

      // Find contractor's bid position
      let marketPosition: BidAnalysis['marketPosition'] = undefined;
      let winningChance = 0;
      const contractorBid = contractorId 
        ? bids.find(b => (b as any).contractorId === contractorId)
        : null;

      if (contractorBid) {
        const contractorAmount = contractorBid.amount || 0;
        
        if (contractorAmount === lowestBid) marketPosition = 'lowest';
        else if (contractorAmount < averageBid) marketPosition = 'below_avg';
        else if (contractorAmount === averageBid || Math.abs(contractorAmount - averageBid) / averageBid < 0.05) marketPosition = 'average';
        else if (contractorAmount < highestBid) marketPosition = 'above_avg';
        else marketPosition = 'highest';

        // Calculate winning chance based on position
        const rank = sortedBids.indexOf(contractorAmount) + 1;
        const totalBids = sortedBids.length;
        winningChance = Math.max(0, Math.min(100, ((totalBids - rank + 1) / totalBids) * 100));
      }

      const recommendations: string[] = [];
      
      if (!contractorBid) {
        if (bids.length === 0) {
          recommendations.push('No competition yet - submit your bid quickly!');
        } else if (competitionLevel === 'low') {
          recommendations.push('Low competition - good time to bid competitively');
        } else if (competitionLevel === 'high') {
          recommendations.push('High competition - consider a more competitive bid');
        }
      } else {
        if (marketPosition === 'lowest') {
          recommendations.push('You have the lowest bid - strong position!');
        } else if (marketPosition === 'highest') {
          recommendations.push('Your bid is the highest - consider adjusting if possible');
        } else if (marketPosition === 'above_avg') {
          recommendations.push('Your bid is above average - might be worth reviewing');
        }
      }

      if (bidSpread > averageBid * 0.3) {
        recommendations.push('Large bid spread - homeowner may prioritize value over lowest price');
      }

      const cost = foundJob.estimatedCost;
      const avgBudget = cost ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost) : 0;
      
      if (avgBudget > 0 && averageBid > 0) {
        const budgetDiff = ((averageBid - avgBudget) / avgBudget) * 100;
        if (Math.abs(budgetDiff) > 20) {
          recommendations.push(
            budgetDiff > 0
              ? 'Bids are significantly above budget range'
              : 'Bids are below budget - opportunity for quality-focused proposal'
          );
        }
      }

      setAnalysis({
        totalBids: bids.length,
        averageBid,
        medianBid,
        lowestBid,
        highestBid,
        bidSpread,
        competitionLevel,
        marketPosition,
        recommendations,
        winningChance: contractorBid ? winningChance : 0
      });
    } catch (error) {
      console.error('Failed to load bid analysis:', error);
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

  if (!analysis || !job) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <ChartBar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No bid data available</p>
        </CardContent>
      </Card>
    );
  }

  const getCompetitionColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getPositionColor = (position?: string) => {
    switch (position) {
      case 'lowest': return 'text-green-500';
      case 'below_avg': return 'text-blue-500';
      case 'average': return 'text-yellow-500';
      case 'above_avg': return 'text-orange-500';
      case 'highest': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
          Bid Analysis
          <Badge variant="secondary">{analysis.totalBids} bid{analysis.totalBids !== 1 ? 's' : ''}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Competition Overview */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-primary">Competition Level</span>
            <Badge className={getCompetitionColor(analysis.competitionLevel)}>
              {analysis.competitionLevel.charAt(0).toUpperCase() + analysis.competitionLevel.slice(1)}
            </Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Average Bid</p>
              <p className="text-lg font-bold">
                ${analysis.averageBid.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Lowest Bid</p>
              <p className="text-lg font-bold text-green-500">
                ${analysis.lowestBid.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Highest Bid</p>
              <p className="text-lg font-bold text-red-500">
                ${analysis.highestBid.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Spread</p>
              <p className="text-lg font-bold">
                ${analysis.bidSpread.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
          </div>
        </div>

        {/* Contractor Position */}
        {analysis.marketPosition && (
          <div className="p-4 rounded-lg bg-background/50 border border-border/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Your Position</span>
              <Badge className={getPositionColor(analysis.marketPosition)}>
                {analysis.marketPosition.replace('_', ' ').charAt(0).toUpperCase() + analysis.marketPosition.replace('_', ' ').slice(1)}
              </Badge>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Winning Chance</span>
                  <span className="text-sm font-semibold">{Math.round(analysis.winningChance)}%</span>
                </div>
                <Progress value={analysis.winningChance} className="h-2" />
              </div>
              <div className="flex items-center gap-2 text-sm">
                {analysis.winningChance >= 70 ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-green-500">Strong position to win</span>
                  </>
                ) : analysis.winningChance >= 40 ? (
                  <>
                    <Warning className="w-4 h-4 text-yellow-500" />
                    <span className="text-yellow-500">Moderate chance</span>
                  </>
                ) : (
                  <>
                    <Warning className="w-4 h-4 text-red-500" />
                    <span className="text-red-500">Consider adjusting bid</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bid Distribution */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Bid Distribution</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Lowest</span>
              <span className="font-semibold">${analysis.lowestBid.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Median</span>
              <span className="font-semibold">${analysis.medianBid.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Average</span>
              <span className="font-semibold">${analysis.averageBid.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Highest</span>
              <span className="font-semibold">${analysis.highestBid.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {analysis.recommendations.length > 0 && (
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-start gap-2 mb-2">
              <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                Recommendations
              </h4>
            </div>
            <ul className="space-y-1">
              {analysis.recommendations.map((rec, index) => (
                <li key={index} className="text-xs text-blue-600 dark:text-blue-500 flex items-start gap-2">
                  <Sparkle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

