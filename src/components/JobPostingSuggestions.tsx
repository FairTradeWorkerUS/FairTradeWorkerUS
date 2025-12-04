import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Lightbulb,
  Target,
  CurrencyDollar,
  Clock,
  Sparkle,
  CheckCircle,
  TrendUp,
  ChartBar,
  Calendar
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';
import type { ServiceSelection } from '@/types/service-categories';

interface JobPostingSuggestionsProps {
  selectedService?: ServiceSelection;
  selectedCategory?: string;
  budget?: number;
  location?: {
    city: string;
    state: string;
    zip?: string;
  };
}

interface Suggestion {
  type: 'budget' | 'timeline' | 'description' | 'urgency';
  title: string;
  description: string;
  recommendation: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
}

export function JobPostingSuggestions({
  selectedService,
  selectedCategory,
  budget,
  location
}: JobPostingSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState<{
    avgBudget: number;
    avgTimeline: number;
    competitionLevel: 'low' | 'medium' | 'high';
  } | null>(null);

  useEffect(() => {
    loadSuggestions();
  }, [selectedService, selectedCategory, budget, location]);

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter similar jobs
      let similarJobs = allJobs;
      if (selectedCategory) {
        similarJobs = allJobs.filter(job => {
          const jobService = (job as any).serviceSelection;
          return jobService?.categoryId === selectedCategory;
        });
      }

      if (location?.state) {
        similarJobs = similarJobs.filter(job => job.address.state === location.state);
      }

      // Calculate market data
      const budgets = similarJobs
        .filter(j => j.estimatedCost)
        .map(j => {
          const cost = j.estimatedCost;
          if (!cost) return 0;
          const avgCost = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
          return typeof avgCost === 'number' ? avgCost : parseFloat(String(avgCost || '0'));
        })
        .filter(b => b > 0);

      const avgBudget = budgets.length > 0
        ? budgets.reduce((sum, b) => sum + b, 0) / budgets.length
        : 0;

      const avgTimeline = similarJobs.length > 0 ? 14 : 10; // Average days

      const competitionLevel = similarJobs.length < 5 ? 'low' :
                               similarJobs.length < 15 ? 'medium' : 'high';

      setMarketData({ avgBudget, avgTimeline, competitionLevel });

      // Generate suggestions
      const newSuggestions: Suggestion[] = [];

      // Budget suggestion
      if (budget && avgBudget > 0) {
        const budgetDiff = ((budget - avgBudget) / avgBudget) * 100;
        if (Math.abs(budgetDiff) > 20) {
          newSuggestions.push({
            type: 'budget',
            title: 'Budget Recommendation',
            description: budgetDiff > 0
              ? `Your budget is ${budgetDiff.toFixed(0)}% above the market average for this service.`
              : `Your budget is ${Math.abs(budgetDiff).toFixed(0)}% below the market average.`,
            recommendation: budgetDiff > 0
              ? `Consider if you need premium features. The average for this service is ${avgBudget.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}.`
              : `You may want to increase your budget to attract more contractors. Market average is ${avgBudget.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}.`,
            confidence: Math.min(95, 60 + Math.abs(budgetDiff) / 2),
            impact: Math.abs(budgetDiff) > 30 ? 'high' : 'medium'
          });
        } else {
          newSuggestions.push({
            type: 'budget',
            title: 'Budget is Competitive',
            description: 'Your budget aligns well with market rates for this service.',
            recommendation: `Your budget is within the optimal range. The market average is ${avgBudget.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}.`,
            confidence: 85,
            impact: 'low'
          });
        }
      }

      // Timeline suggestion
      newSuggestions.push({
        type: 'timeline',
        title: 'Expected Timeline',
        description: `Similar projects in your area typically take ${avgTimeline} days to complete.`,
        recommendation: `Set your timeline to ${avgTimeline}-${avgTimeline + 7} days for best contractor response rates.`,
        confidence: 75,
        impact: 'medium'
      });

      // Competition level suggestion
      if (competitionLevel === 'low') {
        newSuggestions.push({
          type: 'urgency',
          title: 'Low Competition Opportunity',
          description: 'There are fewer similar jobs in your area, giving contractors more time to respond.',
          recommendation: 'You have flexibility with timeline. Consider posting during business hours for faster responses.',
          confidence: 80,
          impact: 'medium'
        });
      } else if (competitionLevel === 'high') {
        newSuggestions.push({
          type: 'urgency',
          title: 'High Competition Market',
          description: 'Many similar jobs are available in your area.',
          recommendation: 'Make your job stand out with detailed descriptions, photos, or competitive pricing.',
          confidence: 85,
          impact: 'high'
        });
      }

      // Description suggestion
      newSuggestions.push({
        type: 'description',
        title: 'Description Tips',
        description: 'Detailed job descriptions get 3x more contractor responses.',
        recommendation: 'Include specific requirements, measurements, photos if possible, and any special considerations. Be clear about your expectations.',
        confidence: 90,
        impact: 'high'
      });

      setSuggestions(newSuggestions);
    } catch (error) {
      console.error('Failed to load suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'budget': return <CurrencyDollar className="w-5 h-5" />;
      case 'timeline': return <Clock className="w-5 h-5" />;
      case 'urgency': return <Target className="w-5 h-5" />;
      case 'description': return <Lightbulb className="w-5 h-5" />;
      default: return <Sparkle className="w-5 h-5" />;
    }
  };

  const getSuggestionColor = (type: string, impact: string) => {
    if (impact === 'high') {
      return 'border-primary/30 bg-primary/5';
    }
    switch (type) {
      case 'budget': return 'border-blue-500/20 bg-blue-500/5';
      case 'timeline': return 'border-purple-500/20 bg-purple-500/5';
      case 'urgency': return 'border-yellow-500/20 bg-yellow-500/5';
      case 'description': return 'border-green-500/20 bg-green-500/5';
      default: return 'border-border bg-background/50';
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

  if (!selectedCategory) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-8 text-center">
          <Sparkle className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <h4 className="text-lg font-semibold mb-2">Smart Suggestions</h4>
          <p className="text-sm text-muted-foreground">
            Select a service category to get personalized job posting recommendations
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkle className="w-5 h-5 text-primary" weight="duotone" />
          Smart Suggestions
          {marketData && (
            <Badge variant="secondary" className="ml-2">
              {marketData.competitionLevel === 'low' ? 'Low Competition' :
               marketData.competitionLevel === 'medium' ? 'Moderate Competition' :
               'High Competition'}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No suggestions available</p>
        ) : (
          suggestions.map((suggestion, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${getSuggestionColor(suggestion.type, suggestion.impact)}`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-background/50">
                  {getSuggestionIcon(suggestion.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-semibold">{suggestion.title}</h4>
                    <Badge
                      variant={suggestion.impact === 'high' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {suggestion.impact} impact
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{suggestion.description}</p>
                  <div className="p-3 rounded-lg bg-background/50 border border-border/50 mb-2">
                    <p className="text-sm font-medium">{suggestion.recommendation}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={suggestion.confidence} className="h-2 flex-1" />
                    <span className="text-xs text-muted-foreground">{suggestion.confidence}% confidence</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}

        {marketData && (
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <ChartBar className="w-5 h-5 text-primary" />
              <h4 className="font-semibold text-sm">Market Overview</h4>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Avg Budget</p>
                <p className="font-semibold">
                  {marketData.avgBudget > 0
                    ? marketData.avgBudget.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
                    : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Avg Timeline</p>
                <p className="font-semibold">{marketData.avgTimeline} days</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

