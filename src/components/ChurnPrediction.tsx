import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Warning,
  TrendDown,
  Users,
  Calendar,
  Target,
  Sparkle,
  CheckCircle,
  ArrowDown,
  ChartLine,
  Clock
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ChurnPredictionProps {
  userRole?: 'homeowner' | 'contractor' | 'operator';
  timeRange?: '30d' | '90d' | '180d' | '1y';
}

interface ChurnRisk {
  userId: string;
  userName: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  factors: string[];
  lastActivity: Date;
  daysSinceLastActivity: number;
  recommendations: string[];
}

interface ChurnPrediction {
  overall: {
    churnRate: number;
    atRiskCount: number;
    totalUsers: number;
    trend: 'increasing' | 'decreasing' | 'stable';
  };
  atRisk: ChurnRisk[];
  insights: string[];
  recommendations: string[];
}

export function ChurnPrediction({ 
  userRole = 'contractor',
  timeRange = '90d'
}: ChurnPredictionProps) {
  const [prediction, setPrediction] = useState<ChurnPrediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'at-risk' | 'insights'>('overview');

  useEffect(() => {
    loadChurnData();
  }, [userRole, timeRange]);

  const loadChurnData = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const allUsers = await dataStore.getUsers();
      
      // Filter users by role
      const users = allUsers.filter(u => u.role === userRole);
      const now = new Date();
      
      // Calculate churn risk for each user
      const atRiskUsers: ChurnRisk[] = [];
      
      users.forEach(user => {
        // Get user's jobs
        let userJobs: Job[] = [];
        if (userRole === 'contractor') {
          userJobs = allJobs.filter(j => j.contractorId === user.id);
        } else {
          userJobs = allJobs.filter(j => j.homeownerId === user.id);
        }
        
        // Calculate risk factors
        const lastJob = userJobs.length > 0
          ? userJobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
          : null;
        
        const lastActivity = lastJob ? new Date(lastJob.createdAt) : new Date(user.createdAt);
        const daysSinceLastActivity = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24);
        
        const completedJobs = userJobs.filter(j => j.status === 'completed');
        const completionRate = userJobs.length > 0 ? (completedJobs.length / userJobs.length) * 100 : 0;
        
        const ratings = completedJobs
          .map(j => j.rating?.overallScore)
          .filter((r): r is number => r !== null && typeof r === 'number');
        const avgRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : 0;
        
        // Calculate risk score (0-100)
        let riskScore = 0;
        const factors: string[] = [];
        const recommendations: string[] = [];
        
        // Days since last activity
        if (daysSinceLastActivity > 90) {
          riskScore += 40;
          factors.push(`No activity for ${Math.round(daysSinceLastActivity)} days`);
          recommendations.push('Re-engage with targeted outreach');
        } else if (daysSinceLastActivity > 60) {
          riskScore += 25;
          factors.push(`Inactive for ${Math.round(daysSinceLastActivity)} days`);
          recommendations.push('Send re-engagement campaign');
        } else if (daysSinceLastActivity > 30) {
          riskScore += 10;
          factors.push(`Reduced activity (${Math.round(daysSinceLastActivity)} days)`);
        }
        
        // Low completion rate
        if (userJobs.length > 0 && completionRate < 50) {
          riskScore += 20;
          factors.push(`Low completion rate: ${completionRate.toFixed(0)}%`);
          recommendations.push('Improve job completion process');
        }
        
        // Low ratings
        if (ratings.length > 0 && avgRating < 3.5) {
          riskScore += 20;
          factors.push(`Low average rating: ${avgRating.toFixed(1)}/5.0`);
          recommendations.push('Focus on quality and customer satisfaction');
        }
        
        // No jobs at all
        if (userJobs.length === 0) {
          riskScore += 30;
          factors.push('No jobs posted/completed');
          recommendations.push('Onboard user with first job opportunity');
        }
        
        // Determine risk level
        let riskLevel: ChurnRisk['riskLevel'] = 'low';
        if (riskScore >= 70) riskLevel = 'critical';
        else if (riskScore >= 50) riskLevel = 'high';
        else if (riskScore >= 30) riskLevel = 'medium';
        
        if (riskScore >= 30) {
          atRiskUsers.push({
            userId: user.id,
            userName: user.name,
            riskLevel,
            riskScore,
            factors,
            lastActivity,
            daysSinceLastActivity,
            recommendations
          });
        }
      });
      
      // Sort by risk score
      atRiskUsers.sort((a, b) => b.riskScore - a.riskScore);
      
      // Calculate overall churn rate
      const atRiskCount = atRiskUsers.length;
      const churnRate = users.length > 0 ? (atRiskCount / users.length) * 100 : 0;
      
      // Determine trend (simplified)
      const trend: 'increasing' | 'decreasing' | 'stable' = churnRate > 20 ? 'increasing' : churnRate < 10 ? 'decreasing' : 'stable';
      
      // Generate insights
      const insights: string[] = [];
      
      if (churnRate > 20) {
        insights.push(`High churn risk: ${churnRate.toFixed(1)}% of users are at risk`);
      } else if (churnRate < 10) {
        insights.push(`Low churn risk: Only ${churnRate.toFixed(1)}% of users are at risk`);
      }
      
      const criticalCount = atRiskUsers.filter(u => u.riskLevel === 'critical').length;
      if (criticalCount > 0) {
        insights.push(`${criticalCount} users at critical risk - immediate action needed`);
      }
      
      const highCount = atRiskUsers.filter(u => u.riskLevel === 'high').length;
      if (highCount > 0) {
        insights.push(`${highCount} users at high risk - prioritize retention efforts`);
      }
      
      // Generate recommendations
      const recommendations: string[] = [];
      
      if (atRiskCount > users.length * 0.2) {
        recommendations.push('Implement retention campaign for at-risk users');
      }
      
      if (criticalCount > 0) {
        recommendations.push('Contact critical risk users immediately');
      }
      
      if (atRiskUsers.filter(u => u.daysSinceLastActivity > 60).length > 0) {
        recommendations.push('Re-engage inactive users with special offers');
      }
      
      if (recommendations.length === 0) {
        recommendations.push('Continue monitoring user engagement');
        recommendations.push('Maintain current retention strategies');
      }

      setPrediction({
        overall: {
          churnRate,
          atRiskCount,
          totalUsers: users.length,
          trend
        },
        atRisk: atRiskUsers,
        insights,
        recommendations
      });
    } catch (error) {
      console.error('Failed to load churn data:', error);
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

  if (!prediction) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Warning className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No churn prediction data available</p>
        </CardContent>
      </Card>
    );
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-600 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-600 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-green-600 bg-green-500/10 border-green-500/20';
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'critical': return <Badge className="bg-red-500">Critical</Badge>;
      case 'high': return <Badge className="bg-orange-500">High</Badge>;
      case 'medium': return <Badge className="bg-yellow-500">Medium</Badge>;
      default: return <Badge variant="secondary">Low</Badge>;
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Warning className="w-5 h-5 text-primary" weight="duotone" />
          Churn Prediction
          <Badge variant={prediction.overall.trend === 'increasing' ? 'destructive' : 'secondary'}>
            {prediction.overall.trend === 'increasing' ? 'Increasing' : prediction.overall.trend === 'decreasing' ? 'Decreasing' : 'Stable'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Overall Metrics */}
        <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Churn Rate</p>
              <p className={`text-3xl font-bold ${prediction.overall.churnRate > 20 ? 'text-red-500' : prediction.overall.churnRate < 10 ? 'text-green-500' : 'text-yellow-500'}`}>
                {prediction.overall.churnRate.toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">At Risk Users</p>
              <p className="text-3xl font-bold">{prediction.overall.atRiskCount}</p>
              <p className="text-xs text-muted-foreground">out of {prediction.overall.totalUsers}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Critical Risk</p>
              <p className="text-3xl font-bold text-red-500">
                {prediction.atRisk.filter(u => u.riskLevel === 'critical').length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">High Risk</p>
              <p className="text-3xl font-bold text-orange-500">
                {prediction.atRisk.filter(u => u.riskLevel === 'high').length}
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="at-risk">At Risk Users</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-6">
            {/* Risk Distribution */}
            <div className="p-4 rounded-lg bg-background/50 border border-border/50">
              <h4 className="text-sm font-semibold mb-3">Risk Distribution</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Critical</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(prediction.atRisk.filter(u => u.riskLevel === 'critical').length / prediction.overall.totalUsers) * 100} className="w-32 h-2" />
                    <span className="text-sm font-semibold">{prediction.atRisk.filter(u => u.riskLevel === 'critical').length}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">High</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(prediction.atRisk.filter(u => u.riskLevel === 'high').length / prediction.overall.totalUsers) * 100} className="w-32 h-2" />
                    <span className="text-sm font-semibold">{prediction.atRisk.filter(u => u.riskLevel === 'high').length}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Medium</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(prediction.atRisk.filter(u => u.riskLevel === 'medium').length / prediction.overall.totalUsers) * 100} className="w-32 h-2" />
                    <span className="text-sm font-semibold">{prediction.atRisk.filter(u => u.riskLevel === 'medium').length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {prediction.recommendations.length > 0 && (
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <h4 className="text-sm font-semibold mb-3">Recommendations</h4>
                <ul className="space-y-1">
                  {prediction.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <Sparkle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="at-risk" className="space-y-4 mt-6">
            {prediction.atRisk.length > 0 ? (
              prediction.atRisk.map((user, index) => (
                <div key={index} className={`p-4 rounded-lg border-2 ${getRiskColor(user.riskLevel)}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">{user.userName}</h4>
                      <p className="text-xs opacity-75">
                        Last activity: {Math.round(user.daysSinceLastActivity)} days ago
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className="text-2xl font-bold">{user.riskScore}</p>
                        <p className="text-xs opacity-75">Risk Score</p>
                      </div>
                      {getRiskBadge(user.riskLevel)}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <Progress value={user.riskScore} className="h-2" />
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-xs font-medium mb-1">Risk Factors:</p>
                    <ul className="space-y-1">
                      {user.factors.map((factor, fIndex) => (
                        <li key={fIndex} className="text-xs flex items-start gap-1">
                          <Warning className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {user.recommendations.length > 0 && (
                    <div className="pt-3 border-t">
                      <p className="text-xs font-medium mb-1">Recommended Actions:</p>
                      <ul className="space-y-1">
                        {user.recommendations.map((rec, rIndex) => (
                          <li key={rIndex} className="text-xs flex items-start gap-1">
                            <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No users at risk - excellent retention!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4 mt-6">
            {prediction.insights.length > 0 ? (
              <div className="space-y-2">
                {prediction.insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <Target className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground">
                <Warning className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Not enough data to generate insights</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

