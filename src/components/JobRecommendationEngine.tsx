import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Sparkle,
  Star,
  MapPin,
  Clock,
  CurrencyDollar,
  CheckCircle,
  ArrowRight,
  Target,
  TrendUp
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface JobRecommendationEngineProps {
  userId: string;
  userRole?: 'homeowner' | 'contractor';
  maxRecommendations?: number;
}

interface JobRecommendation {
  job: Job;
  matchScore: number; // 0-100
  reasons: string[];
  factors: {
    location: number;
    category: number;
    budget: number;
    timeline: number;
    experience: number;
  };
  estimatedWinRate: number;
  priority: 'high' | 'medium' | 'low';
}

export function JobRecommendationEngine({
  userId,
  userRole = 'contractor',
  maxRecommendations = 10
}: JobRecommendationEngineProps) {
  const [recommendations, setRecommendations] = useState<JobRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'high-priority' | 'best-match'>('all');

  useEffect(() => {
    loadRecommendations();
  }, [userId, userRole, maxRecommendations]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      const user = allUsers.find(u => u.id === userId);
      if (!user) {
        setRecommendations([]);
        return;
      }

      // Get user's historical data
      let userJobs: Job[] = [];
      if (userRole === 'contractor') {
        userJobs = allJobs.filter(j => j.contractorId === userId);
      } else {
        userJobs = allJobs.filter(j => j.homeownerId === userId);
      }

      // Get available jobs (pending, not assigned)
      const availableJobs = allJobs.filter(j => 
        (j.status === 'bidding' || j.status === 'posted') && 
        (!j.contractorId || j.contractorId !== userId) &&
        j.homeownerId !== userId
      );

      // Calculate recommendations
      const jobRecommendations: JobRecommendation[] = availableJobs.map(job => {
        // Location match
        const userLocation = user.contractorProfile?.location;
        let locationScore = 50;
        if (userLocation && job.address) {
          const userZip = userLocation.address.match(/\d{5}/)?.[0];
          if (userZip === job.address.zip) {
            locationScore = 100;
          } else if (job.address.city && userLocation.address.includes(job.address.city)) {
            locationScore = 80;
          } else if (job.address.state && userLocation.address.includes(job.address.state)) {
            locationScore = 60;
          }
        }

        // Category match
        let categoryScore = 50;
        const userCategories = new Set(
          userJobs.map(j => j.serviceCategory).filter((c): c is string => !!c)
        );
        if (job.serviceCategory && userCategories.has(job.serviceCategory)) {
          categoryScore = 90;
        } else if (job.serviceCategory) {
          categoryScore = 30;
        }

        // Budget match
        let budgetScore = 50;
        const userAvgJobValue = userJobs.length > 0
          ? userJobs.reduce((sum, j) => {
              const cost = j.estimatedCost || j.actualCost;
              if (!cost) return sum;
              const value = typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost;
              return sum + (typeof value === 'number' ? value : 0);
            }, 0) / userJobs.length
          : 0;

        if (userAvgJobValue > 0 && job.estimatedCost) {
          const jobValue = typeof job.estimatedCost === 'object'
            ? (job.estimatedCost.min + job.estimatedCost.max) / 2
            : job.estimatedCost;
          const diff = Math.abs(jobValue - userAvgJobValue) / userAvgJobValue;
          budgetScore = Math.max(20, 100 - (diff * 100));
        }

        // Timeline match
        let timelineScore = 70;
        if (job.scheduledEnd) {
          const daysUntil = (new Date(job.scheduledEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
          if (daysUntil > 0 && daysUntil < 30) {
            timelineScore = 90;
          } else if (daysUntil > 30) {
            timelineScore = 60;
          }
        }

        // Experience match (for contractors)
        let experienceScore = 50;
        if (userRole === 'contractor') {
          const completedJobs = userJobs.filter(j => j.status === 'completed');
          const completionRate = userJobs.length > 0 ? completedJobs.length / userJobs.length : 0;
          experienceScore = completionRate * 100;
        }

        // Calculate overall match score
        const matchScore = (
          locationScore * 0.25 +
          categoryScore * 0.25 +
          budgetScore * 0.20 +
          timelineScore * 0.15 +
          experienceScore * 0.15
        );

        // Generate reasons
        const reasons: string[] = [];
        if (locationScore > 80) reasons.push('Perfect location match');
        if (categoryScore > 80) reasons.push('Matches your expertise');
        if (budgetScore > 70) reasons.push('Budget aligns with your typical jobs');
        if (timelineScore > 80) reasons.push('Timeline fits your schedule');
        if (experienceScore > 70) reasons.push('Matches your experience level');

        // Estimate win rate based on competition
        const bids = job.bids || [];
        const competitionLevel = bids.length;
        const estimatedWinRate = Math.max(10, 100 - (competitionLevel * 5) - (matchScore < 60 ? 20 : 0));

        // Determine priority
        let priority: 'high' | 'medium' | 'low' = 'medium';
        if (matchScore > 80 && estimatedWinRate > 50) {
          priority = 'high';
        } else if (matchScore < 50 || estimatedWinRate < 30) {
          priority = 'low';
        }

        return {
          job,
          matchScore,
          reasons,
          factors: {
            location: locationScore,
            category: categoryScore,
            budget: budgetScore,
            timeline: timelineScore,
            experience: experienceScore
          },
          estimatedWinRate,
          priority
        };
      });

      // Sort by match score
      jobRecommendations.sort((a, b) => b.matchScore - a.matchScore);

      setRecommendations(jobRecommendations.slice(0, maxRecommendations));
    } catch (error) {
      console.error('Failed to load recommendations:', error);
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

  if (recommendations.length === 0) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Sparkle className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No job recommendations available</p>
        </CardContent>
      </Card>
    );
  }

  const highPriority = recommendations.filter(r => r.priority === 'high');
  const bestMatch = recommendations.filter(r => r.matchScore > 80);

  const getDisplayRecommendations = () => {
    switch (activeTab) {
      case 'high-priority': return highPriority;
      case 'best-match': return bestMatch;
      default: return recommendations;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-green-500/10 border-green-500/20';
      case 'medium': return 'bg-yellow-500/10 border-yellow-500/20';
      default: return 'bg-gray-500/10 border-gray-500/20';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkle className="w-5 h-5 text-primary" weight="duotone" />
          Job Recommendation Engine
          <Badge variant="secondary">{recommendations.length} recommendations</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All ({recommendations.length})</TabsTrigger>
            <TabsTrigger value="high-priority">High Priority ({highPriority.length})</TabsTrigger>
            <TabsTrigger value="best-match">Best Match ({bestMatch.length})</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 mt-6">
            {getDisplayRecommendations().map((rec, index) => {
              const cost = rec.job.estimatedCost || rec.job.actualCost;
              const jobValue = cost
                ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost)
                : 0;

              return (
                <motion.div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${getPriorityColor(rec.priority)}`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{rec.job.title || 'Untitled Job'}</h4>
                        <Badge variant={rec.priority === 'high' ? 'default' : 'secondary'}>
                          {rec.priority} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {rec.job.description?.substring(0, 150)}...
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-2xl font-bold">{Math.round(rec.matchScore)}</p>
                      <p className="text-xs text-muted-foreground">Match Score</p>
                    </div>
                  </div>

                  {/* Match Factors */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Location</p>
                      <Progress value={rec.factors.location} className="h-2" />
                      <p className="text-xs mt-1">{Math.round(rec.factors.location)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Category</p>
                      <Progress value={rec.factors.category} className="h-2" />
                      <p className="text-xs mt-1">{Math.round(rec.factors.category)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Budget</p>
                      <Progress value={rec.factors.budget} className="h-2" />
                      <p className="text-xs mt-1">{Math.round(rec.factors.budget)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Timeline</p>
                      <Progress value={rec.factors.timeline} className="h-2" />
                      <p className="text-xs mt-1">{Math.round(rec.factors.timeline)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Experience</p>
                      <Progress value={rec.factors.experience} className="h-2" />
                      <p className="text-xs mt-1">{Math.round(rec.factors.experience)}%</p>
                    </div>
                  </div>

                  {/* Job Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    {rec.job.address?.city && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{rec.job.address.city}</span>
                      </div>
                    )}
                    {jobValue > 0 && (
                      <div className="flex items-center gap-2">
                        <CurrencyDollar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">${Math.round(jobValue).toLocaleString()}</span>
                      </div>
                    )}
                    {rec.job.scheduledEnd && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          {new Date(rec.job.scheduledEnd).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{Math.round(rec.estimatedWinRate)}% win rate</span>
                    </div>
                  </div>

                  {/* Reasons */}
                  {rec.reasons.length > 0 && (
                    <div className="pt-3 border-t">
                      <p className="text-xs font-medium mb-2">Why this matches:</p>
                      <div className="flex flex-wrap gap-2">
                        {rec.reasons.map((reason, rIndex) => (
                          <Badge key={rIndex} variant="outline" className="text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

