import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Star,
  CheckCircle,
  MapPin,
  Clock,
  ShieldCheck,
  TrendingUp,
  Award,
  Briefcase
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';

interface ContractorMatchScoreProps {
  jobId: string;
  contractorId: string;
  onScoreChange?: (score: number) => void;
}

interface MatchScore {
  overall: number;
  breakdown: {
    location: number;
    experience: number;
    rating: number;
    availability: number;
    specialties: number;
  };
  factors: string[];
  recommendations: string[];
}

export function ContractorMatchScore({
  jobId,
  contractorId,
  onScoreChange
}: ContractorMatchScoreProps) {
  const [matchScore, setMatchScore] = useState<MatchScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState<Job | null>(null);
  const [contractor, setContractor] = useState<User | null>(null);

  useEffect(() => {
    loadData();
  }, [jobId, contractorId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const jobs = await dataStore.getJobs();
      const users = await dataStore.getUsers();
      
      const foundJob = jobs.find(j => j.id === jobId);
      const foundContractor = users.find(u => u.id === contractorId && u.role === 'contractor');
      
      setJob(foundJob || null);
      setContractor(foundContractor || null);

      if (foundJob && foundContractor) {
        const score = calculateMatchScore(foundJob, foundContractor);
        setMatchScore(score);
        onScoreChange?.(score.overall);
      }
    } catch (error) {
      console.error('Failed to load match score data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMatchScore = (job: Job, contractor: User): MatchScore => {
    const breakdown = {
      location: calculateLocationScore(job, contractor),
      experience: calculateExperienceScore(contractor),
      rating: calculateRatingScore(contractor),
      availability: calculateAvailabilityScore(contractor),
      specialties: calculateSpecialtyScore(job, contractor)
    };

    const overall = Math.round(
      (breakdown.location * 0.2 +
       breakdown.experience * 0.25 +
       breakdown.rating * 0.25 +
       breakdown.availability * 0.15 +
       breakdown.specialties * 0.15)
    );

    const factors: string[] = [];
    if (breakdown.location > 80) factors.push('Great location match');
    if (breakdown.experience > 80) factors.push('Extensive experience');
    if (breakdown.rating > 80) factors.push('High ratings');
    if (breakdown.availability > 80) factors.push('Good availability');
    if (breakdown.specialties > 80) factors.push('Perfect specialty match');

    const recommendations: string[] = [];
    if (breakdown.location < 60) recommendations.push('Consider location distance');
    if (breakdown.experience < 60) recommendations.push('Check contractor experience');
    if (breakdown.rating < 60) recommendations.push('Review ratings carefully');
    if (breakdown.availability < 60) recommendations.push('Confirm availability');

    return {
      overall,
      breakdown,
      factors,
      recommendations
    };
  };

  const calculateLocationScore = (job: Job, contractor: User): number => {
    // Simplified location matching - in real app would use distance calculation
    const jobState = job.address?.state;
    const contractorState = (contractor as any).address?.state;
    
    if (jobState === contractorState) return 85;
    return 60;
  };

  const calculateExperienceScore = (contractor: User): number => {
    const profile = (contractor as any).contractorProfile;
    if (!profile) return 50;
    
    const yearsExp = profile.yearsExperience || 0;
    const jobsCompleted = profile.jobsCompleted || 0;
    
    let score = 50;
    if (yearsExp >= 10) score += 25;
    else if (yearsExp >= 5) score += 15;
    else if (yearsExp >= 2) score += 10;
    
    if (jobsCompleted >= 100) score += 25;
    else if (jobsCompleted >= 50) score += 15;
    else if (jobsCompleted >= 10) score += 10;
    
    return Math.min(100, score);
  };

  const calculateRatingScore = (contractor: User): number => {
    const profile = (contractor as any).contractorProfile;
    if (!profile || !profile.rating) return 50;
    
    const rating = profile.rating.overallScore || profile.rating || 0;
    return Math.round(rating * 20); // Convert 0-5 to 0-100
  };

  const calculateAvailabilityScore = (contractor: User): number => {
    // Simplified - would check actual availability in real app
    return 75;
  };

  const calculateSpecialtyScore = (job: Job, contractor: User): number => {
    const jobService = (job as any).serviceSelection;
    const contractorSpecialties = (contractor as any).contractorProfile?.specialties || [];
    
    if (!jobService || !contractorSpecialties.length) return 60;
    
    // Check if contractor has matching specialty
    const hasMatch = contractorSpecialties.some((spec: string) =>
      spec.toLowerCase().includes(jobService.service?.toLowerCase() || '')
    );
    
    return hasMatch ? 90 : 60;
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

  if (!matchScore || !contractor) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6 text-center">
          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No match data available</p>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Fair Match';
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" weight="duotone" />
          Contractor Match Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Score */}
        <div className="text-center p-6 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="text-white bg-gradient-to-br from-primary to-accent">
                {contractor.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="text-left">
              <p className="font-semibold text-lg">{contractor.name}</p>
              <p className="text-sm text-muted-foreground">Match Score</p>
            </div>
          </div>
          <div className="mt-4">
            <div className={`text-5xl font-bold ${getScoreColor(matchScore.overall)}`}>
              {matchScore.overall}
            </div>
            <p className={`text-lg font-medium ${getScoreColor(matchScore.overall)}`}>
              {getScoreLabel(matchScore.overall)}
            </p>
            <Progress value={matchScore.overall} className="h-3 mt-4" />
          </div>
        </div>

        {/* Score Breakdown */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Score Breakdown</h4>
          <div className="space-y-3">
            {Object.entries(matchScore.breakdown).map(([key, score]) => {
              const icons: Record<string, any> = {
                location: MapPin,
                experience: Briefcase,
                rating: Star,
                availability: Clock,
                specialties: Award
              };
              const labels: Record<string, string> = {
                location: 'Location',
                experience: 'Experience',
                rating: 'Ratings',
                availability: 'Availability',
                specialties: 'Specialties'
              };
              
              const Icon = icons[key] || CheckCircle;
              const label = labels[key] || key;

              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{label}</span>
                    </div>
                    <span className={`text-sm font-semibold ${getScoreColor(score)}`}>
                      {score}%
                    </span>
                  </div>
                  <Progress value={score} className="h-2" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Positive Factors */}
        {matchScore.factors.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Why This Match Works
            </h4>
            <div className="space-y-1">
              {matchScore.factors.map((factor, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  {factor}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {matchScore.recommendations.length > 0 && (
          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <h4 className="text-sm font-semibold mb-2 text-yellow-700 dark:text-yellow-400">
              Consider This
            </h4>
            <ul className="space-y-1">
              {matchScore.recommendations.map((rec, index) => (
                <li key={index} className="text-xs text-yellow-600 dark:text-yellow-500">
                  • {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

