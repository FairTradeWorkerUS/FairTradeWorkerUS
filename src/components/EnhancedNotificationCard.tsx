import { motion } from 'framer-motion';
import {
  CheckCircle,
  Info,
  Warning,
  Star,
  CurrencyDollar,
  Hammer,
  ChatCircle,
  Calendar,
  ArrowRight,
  MapPin,
  Clock,
  User as UserIcon,
  Building,
  Briefcase
} from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { dataStore } from '@/lib/store';
import type { Job, Notification as NotificationType, User } from '@/lib/types';
import { useState, useEffect } from 'react';

interface EnhancedNotificationCardProps {
  notification: NotificationType;
  onMarkRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onAction?: (notification: NotificationType) => void;
}

export function EnhancedNotificationCard({
  notification,
  onMarkRead,
  onDelete,
  onAction
}: EnhancedNotificationCardProps) {
  const [relatedJob, setRelatedJob] = useState<Job | null>(null);
  const [relatedUser, setRelatedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRelatedData();
  }, [notification]);

  const loadRelatedData = async () => {
    if (!notification.data) return;
    
    setLoading(true);
    try {
      // Load related job if jobId exists in data
      if (notification.data.jobId) {
        const job = await dataStore.getJobById(notification.data.jobId as string);
        if (job) setRelatedJob(job);
      }

      // Load related user if userId exists in data
      if (notification.data.userId || notification.data.contractorId || notification.data.homeownerId) {
        const userId = notification.data.userId || notification.data.contractorId || notification.data.homeownerId;
        const user = await dataStore.getUserById(userId as string);
        if (user) setRelatedUser(user);
      }
    } catch (error) {
      console.error('Failed to load related data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = () => {
    switch (notification.type) {
      case 'job_posted':
      case 'bid_accepted':
        return <CheckCircle className="w-5 h-5" weight="fill" />;
      case 'bid_received':
      case 'message':
        return <ChatCircle className="w-5 h-5" weight="fill" />;
      case 'payment_received':
        return <CurrencyDollar className="w-5 h-5" weight="fill" />;
      case 'rating_received':
        return <Star className="w-5 h-5" weight="fill" />;
      default:
        return <Info className="w-5 h-5" weight="fill" />;
    }
  };

  const getIconColor = () => {
    switch (notification.type) {
      case 'job_posted':
      case 'bid_accepted':
        return 'text-green-500 bg-green-500/10';
      case 'bid_received':
      case 'message':
        return 'text-accent bg-accent/10';
      case 'payment_received':
        return 'text-secondary bg-secondary/10';
      case 'rating_received':
        return 'text-yellow-500 bg-yellow-500/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="group"
    >
      <Card
        className={`transition-all hover:shadow-md cursor-pointer ${
          !notification.read ? 'border-2 border-primary/30 bg-primary/5' : ''
        }`}
        onClick={() => !notification.read && onMarkRead?.(notification.id)}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-xl ${getIconColor()}`}>
              {getIcon()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold">{notification.title}</h4>
                  {!notification.read && (
                    <Badge variant="default" className="text-xs">
                      New
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatTimeAgo(new Date(notification.createdAt))}
                </span>
              </div>

              <p className="text-sm text-muted-foreground mb-3">{notification.message}</p>

              {/* Job Preview */}
              {relatedJob && (
                <div className="p-3 rounded-lg bg-muted/50 mb-3 border border-border/50">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Briefcase className="w-4 h-4 text-muted-foreground" />
                        <h5 className="font-semibold text-sm line-clamp-1">{relatedJob.title}</h5>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                        {relatedJob.description}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {relatedJob.address.city}, {relatedJob.address.state}
                        </span>
                        {relatedJob.estimatedCost && (
                          <span className="flex items-center gap-1">
                            <CurrencyDollar className="w-3 h-3" />
                            ${(relatedJob.estimatedCost.max / 1000).toFixed(1)}k
                          </span>
                        )}
                        {relatedJob.laborHours && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {relatedJob.laborHours}h
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* User Preview */}
              {relatedUser && (
                <div className="flex items-center gap-2 mb-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={relatedUser.avatar} alt={relatedUser.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {relatedUser.name[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{relatedUser.name}</p>
                    {relatedUser.contractorProfile && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Star className="w-3 h-3 text-yellow-500" weight="fill" />
                        <span>{relatedUser.contractorProfile.rating}/100</span>
                        <span>•</span>
                        <span>{relatedUser.contractorProfile.completedJobs} jobs</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-3">
                {notification.data?.actionUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAction?.(notification);
                    }}
                  >
                    View Details
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

