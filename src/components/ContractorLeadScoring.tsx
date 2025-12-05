import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Target,
  Star,
  TrendUp,
  MapPin,
  Clock,
  CurrencyDollar,
  CheckCircle,
  Warning,
  Sparkle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ContractorLeadScoringProps {
  contractorId: string;
  maxLeads?: number;
}

interface LeadScore {
  job: Job;
  homeowner: User | null;
  overallScore: number; // 0-100
  factors: {
    budget: number;
    location: number;
    urgency: number;
    category: number;
    homeownerHistory: number;
  };
  priority: 'hot' | 'warm' | 'cold';
  estimatedValue: number;
  winProbability: number;
  recommendedAction: string;
}

export function ContractorLeadScoring({
  contractorId,
  maxLeads = 20
}: ContractorLeadScoringProps) {
  const [leads, setLeads] = useState<LeadScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'hot' | 'warm' | 'cold'>('all');

  useEffect(() => {
    loadLeads();
  }, [contractorId, maxLeads]);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      // Get contractor's profile
      const contractor = allUsers.find(u => u.id === contractorId);
      if (!contractor) {
        setLeads([]);
        return;
      }

      // Get contractor's completed jobs for history
      const contractorJobs = allJobs.filter(j => j.contractorId === contractorId);
      const completedJobs = contractorJobs.filter(j => j.status === 'completed');

      // Get available leads (pending jobs not yet assigned)
      const availableLeads = allJobs.filter(j => 
        (j.status === 'bidding' || j.status === 'posted') && 
        (!j.contractorId || j.contractorId !== contractorId) &&
        j.homeownerId !== contractorId
      );

      // Score each lead
      const scoredLeads: LeadScore[] = availableLeads.map(job => {
        const homeowner = allUsers.find(u => u.id === job.homeownerId);
        
        // Budget score (0-25 points)
        const cost = job.estimatedCost || job.actualCost;
        const jobValue = cost
          ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost)
          : 0;
        
        let budgetScore = 0;
        if (jobValue > 0) {
          const avgContractorJob = completedJobs.length > 0
            ? completedJobs.reduce((sum, j) => {
                const c = j.estimatedCost || j.actualCost;
                if (!c) return sum;
                const v = typeof c === 'object' ? (c.min + c.max) / 2 : c;
                return sum + (typeof v === 'number' ? v : 0);
              }, 0) / completedJobs.length
            : 0;

          if (avgContractorJob > 0) {
            const ratio = jobValue / avgContractorJob;
            if (ratio >= 1.2) budgetScore = 25;
            else if (ratio >= 1.0) budgetScore = 20;
            else if (ratio >= 0.8) budgetScore = 15;
            else if (ratio >= 0.6) budgetScore = 10;
            else budgetScore = 5;
          } else {
            budgetScore = jobValue > 10000 ? 20 : jobValue > 5000 ? 15 : 10;
          }
        }

        // Location score (0-20 points)
        let locationScore = 10;
        if (contractor.contractorProfile?.location && job.address) {
          if (contractor.contractorProfile.location.address === job.address.zip) {
            locationScore = 20;
          } else if (job.address.city && contractor.contractorProfile.location.address.includes(job.address.city)) {
            locationScore = 15;
          } else if (job.address.state && contractor.contractorProfile.location.address.includes(job.address.state)) {
            locationScore = 12;
          }
        }

        // Urgency score (0-20 points)
        let urgencyScore = 10;
        if (job.scheduledEnd) {
          const daysUntil = (new Date(job.scheduledEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
          if (daysUntil < 7) urgencyScore = 20;
          else if (daysUntil < 14) urgencyScore = 15;
          else if (daysUntil < 30) urgencyScore = 12;
        }
        if (job.urgency === 'urgent') urgencyScore = 20;
        else if (job.urgency === 'emergency') urgencyScore = 15;

        // Category score (0-20 points)
        let categoryScore = 10;
        const contractorCategories = new Set(
          completedJobs.map(j => j.serviceCategory).filter((c): c is string => !!c)
        );
        if (job.serviceCategory && contractorCategories.has(job.serviceCategory)) {
          categoryScore = 20;
        } else if (job.serviceCategory) {
          categoryScore = 8;
        }

        // Homeowner history score (0-15 points)
        let homeownerHistoryScore = 5;
        if (homeowner) {
          const homeownerJobs = allJobs.filter(j => j.homeownerId === homeowner.id);
          const completedHomeownerJobs = homeownerJobs.filter(j => j.status === 'completed');
          
          if (completedHomeownerJobs.length > 0) {
            // Repeat customer
            homeownerHistoryScore = 15;
          } else if (homeownerJobs.length > 0) {
            // Active user
            homeownerHistoryScore = 10;
          }
          
          // Check ratings
          const ratings = completedHomeownerJobs
            .map(j => j.rating?.overallScore)
            .filter((r): r is number => r !== null && typeof r === 'number');
          if (ratings.length > 0) {
            const avgRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
            if (avgRating > 4.5) homeownerHistoryScore += 5;
          }
        }

        // Calculate overall score
        const overallScore = budgetScore + locationScore + urgencyScore + categoryScore + homeownerHistoryScore;

        // Determine priority
        let priority: 'hot' | 'warm' | 'cold' = 'cold';
        if (overallScore >= 70) priority = 'hot';
        else if (overallScore >= 50) priority = 'warm';

        // Estimate win probability
        const competition = (job.bids || []).length;
        const baseWinRate = 50;
        const winProbability = Math.max(10, Math.min(90, baseWinRate - (competition * 5) + (overallScore - 50)));

        // Recommended action
        let recommendedAction = 'Monitor';
        if (priority === 'hot') {
          recommendedAction = 'Bid immediately - high-value opportunity';
        } else if (priority === 'warm') {
          recommendedAction = 'Consider bidding - good match';
        } else {
          recommendedAction = 'Low priority - focus on better leads';
        }

        return {
          job,
          homeowner: homeowner ?? null,
          overallScore,
          factors: {
            budget: budgetScore,
            location: locationScore,
            urgency: urgencyScore,
            category: categoryScore,
            homeownerHistory: homeownerHistoryScore
          },
          priority,
          estimatedValue: jobValue,
          winProbability,
          recommendedAction
        };
      });

      // Sort by score
      scoredLeads.sort((a, b) => b.overallScore - a.overallScore);

      setLeads(scoredLeads.slice(0, maxLeads));
    } catch (error) {
      console.error('Failed to load leads:', error);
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

  if (leads.length === 0) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Target className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No leads available</p>
        </CardContent>
      </Card>
    );
  }

  const hotLeads = leads.filter(l => l.priority === 'hot');
  const warmLeads = leads.filter(l => l.priority === 'warm');
  const coldLeads = leads.filter(l => l.priority === 'cold');

  const getDisplayLeads = () => {
    switch (activeTab) {
      case 'hot': return hotLeads;
      case 'warm': return warmLeads;
      case 'cold': return coldLeads;
      default: return leads;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'hot': return 'bg-red-500/10 border-red-500/20 text-red-600';
      case 'warm': return 'bg-orange-500/10 border-orange-500/20 text-orange-600';
      default: return 'bg-gray-500/10 border-gray-500/20 text-gray-600';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'hot': return <Badge className="bg-red-500">Hot Lead</Badge>;
      case 'warm': return <Badge className="bg-orange-500">Warm Lead</Badge>;
      default: return <Badge variant="secondary">Cold Lead</Badge>;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" weight="duotone" />
          Lead Scoring
          <Badge variant="secondary">
            {hotLeads.length} hot, {warmLeads.length} warm, {coldLeads.length} cold
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All ({leads.length})</TabsTrigger>
            <TabsTrigger value="hot">Hot ({hotLeads.length})</TabsTrigger>
            <TabsTrigger value="warm">Warm ({warmLeads.length})</TabsTrigger>
            <TabsTrigger value="cold">Cold ({coldLeads.length})</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 mt-6">
            {getDisplayLeads().map((lead, index) => (
              <motion.div
                key={index}
                className={`p-4 rounded-lg border-2 ${getPriorityColor(lead.priority)}`}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{lead.job.title || 'Untitled Job'}</h4>
                      {getPriorityBadge(lead.priority)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {lead.job.description?.substring(0, 150)}...
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-2xl font-bold">{Math.round(lead.overallScore)}</p>
                    <p className="text-xs text-muted-foreground">Lead Score</p>
                  </div>
                </div>

                {/* Score Factors */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">
                  {Object.entries(lead.factors).map(([key, value]) => (
                    <div key={key}>
                      <p className="text-xs text-muted-foreground mb-1 capitalize">{key}</p>
                      <Progress value={value} className="h-2" />
                      <p className="text-xs mt-1">{Math.round(value)}/25</p>
                    </div>
                  ))}
                </div>

                {/* Job Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  {lead.job.address?.city && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{lead.job.address.city}</span>
                    </div>
                  )}
                  {lead.estimatedValue > 0 && (
                    <div className="flex items-center gap-2">
                      <CurrencyDollar className="w-4 h-4" />
                      <span className="text-sm">${Math.round(lead.estimatedValue).toLocaleString()}</span>
                    </div>
                  )}
                  {lead.job.scheduledEnd && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">
                        {new Date(lead.job.scheduledEnd).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <TrendUp className="w-4 h-4" />
                    <span className="text-sm">{Math.round(lead.winProbability)}% win prob</span>
                  </div>
                </div>

                {/* Recommended Action */}
                <div className="pt-3 border-t">
                  <div className="flex items-center gap-2">
                    {lead.priority === 'hot' ? (
                      <Warning className="w-4 h-4 text-red-500" />
                    ) : (
                      <Sparkle className="w-4 h-4" />
                    )}
                    <p className="text-sm font-medium">{lead.recommendedAction}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

