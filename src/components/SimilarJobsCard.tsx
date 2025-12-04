import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  MapPin, 
  Clock, 
  CurrencyDollar,
  Briefcase,
  TrendingUp
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface SimilarJobsCardProps {
  job: Job;
  onJobSelect?: (job: Job) => void;
  maxJobs?: number;
}

export function SimilarJobsCard({ job, onJobSelect, maxJobs = 5 }: SimilarJobsCardProps) {
  const [similarJobs, setSimilarJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSimilarJobs();
  }, [job]);

  const loadSimilarJobs = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Get job category
      const jobCategoryId = (job as any).categoryId || 
                           (job as any).serviceSelection?.categoryId ||
                           null;
      
      // Find similar jobs (same category, different job)
      const similar = allJobs
        .filter(j => {
          if (j.id === job.id) return false;
          if (j.status !== 'posted' && j.status !== 'bidding') return false;
          
          // Match by category
          if (jobCategoryId) {
            const jCategoryId = (j as any).categoryId || 
                               (j as any).serviceSelection?.categoryId;
            return jCategoryId === jobCategoryId;
          }
          
          // Fallback: match by similar title/description keywords
          const jobKeywords = (job.title + ' ' + job.description).toLowerCase().split(/\s+/);
          const jKeywords = (j.title + ' ' + j.description).toLowerCase().split(/\s+/);
          const commonKeywords = jobKeywords.filter(k => jKeywords.includes(k) && k.length > 4);
          return commonKeywords.length >= 2;
        })
        .sort((a, b) => {
          // Sort by relevance (similar location, urgency, etc.)
          const locationMatch = a.address.state === job.address.state ? 1 : 0;
          const urgencyMatch = a.urgency === job.urgency ? 1 : 0;
          return (locationMatch + urgencyMatch) - (b.address.state === job.address.state ? 1 : 0) - (b.urgency === job.urgency ? 1 : 0);
        })
        .slice(0, maxJobs);
      
      setSimilarJobs(similar);
    } catch (error) {
      console.error('Failed to load similar jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(0)}K`;
    }
    return `$${amount}`;
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return `${Math.floor(days / 30)} months ago`;
  };

  if (loading) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-3/4 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (similarJobs.length === 0) {
    return null;
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" weight="duotone" />
          Similar Jobs ({similarJobs.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {similarJobs.map((similarJob, index) => (
          <motion.div
            key={similarJob.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-4 rounded-lg border bg-background/50 hover:bg-background/80 transition-colors cursor-pointer"
            onClick={() => onJobSelect?.(similarJob)}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 mb-2">
                  <h4 className="font-semibold line-clamp-1">{similarJob.title}</h4>
                  {similarJob.urgency === 'urgent' || similarJob.urgency === 'emergency' ? (
                    <Badge variant={similarJob.urgency === 'emergency' ? 'destructive' : 'secondary'} className="flex-shrink-0">
                      {similarJob.urgency}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {similarJob.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {similarJob.address.city}, {similarJob.address.state}
                  </span>
                  <span className="flex items-center gap-1">
                    <CurrencyDollar className="w-3 h-3" />
                    {formatCurrency(similarJob.estimatedCost?.max || 0)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTimeAgo(new Date(similarJob.createdAt))}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  onJobSelect?.(similarJob);
                }}
              >
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        ))}
        {similarJobs.length >= maxJobs && (
          <div className="pt-2 border-t text-center">
            <p className="text-xs text-muted-foreground">
              Showing {maxJobs} of {similarJobs.length} similar jobs
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

