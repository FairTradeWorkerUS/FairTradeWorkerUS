// My Bids Tab - Shows all bids submitted by contractor
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Clock,
  CurrencyDollar,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Hourglass,
} from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PushableButton } from '@/components/PushableButton';
import type { Job, User, Bid } from '@/lib/types';
import { dataStore } from '@/lib/store';
import { toast } from 'sonner';
import { EmptyState } from './EmptyState';
import { LoadingState, SkeletonLoader } from './EnhancedLoadingState';
import { EnhancedExport } from './EnhancedExport';

interface MyBidsTabProps {
  user?: User;
}

export function MyBidsTab({ user }: MyBidsTabProps) {
  const [bids, setBids] = useState<Array<{ bid: Bid; job: Job }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBids();
  }, [user]);

  const loadBids = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      const myBids: Array<{ bid: Bid; job: Job }> = [];
      
      allJobs.forEach(job => {
        job.bids.forEach(bid => {
          if (bid.contractorId === user.id) {
            myBids.push({ bid, job });
          }
        });
      });
      
      // Sort by most recent first
      myBids.sort((a, b) => 
        new Date(b.bid.createdAt).getTime() - new Date(a.bid.createdAt).getTime()
      );
      
      setBids(myBids);
    } catch (error) {
      console.error('Failed to load bids:', error);
      toast.error('Failed to load your bids');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="w-5 h-5 text-green-600" weight="duotone" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" weight="duotone" />;
      case 'withdrawn':
        return <XCircle className="w-5 h-5 text-gray-600" weight="duotone" />;
      default:
        return <Hourglass className="w-5 h-5 text-yellow-600" weight="duotone" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'rejected':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'withdrawn':
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
      default:
        return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return <SkeletonLoader variant="list" count={5} className="p-6" />;
  }

  if (bids.length === 0) {
    return (
      <EmptyState
        type="tasks"
        title="No Bids Yet"
        description="Start bidding on jobs to see them here"
        actionLabel="Browse Jobs"
        onAction={() => window.location.hash = '#jobs'}
        size="lg"
      />
    );
  }

  // Group bids by status
  const pendingBids = bids.filter(({ bid }) => bid.status === 'pending');
  const acceptedBids = bids.filter(({ bid }) => bid.status === 'accepted');
  const rejectedBids = bids.filter(({ bid }) => bid.status === 'rejected' || bid.status === 'withdrawn');

  return (
    <div className="space-y-6">
      {/* Header with Export */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Bids</h2>
        <EnhancedExport
          data={bids.map(({ bid, job }) => ({
            jobTitle: job.title,
            bidAmount: bid.amount,
            status: bid.status,
            submittedDate: new Date(bid.createdAt).toISOString(),
            jobLocation: `${job.address.city}, ${job.address.state}`,
            jobBudget: `${job.estimatedCost?.min || 0} - ${job.estimatedCost?.max || 0}`,
          }))}
          filename={`my-bids-${new Date().toISOString().split('T')[0]}`}
          title="My Bids Export"
          formats={['csv', 'json', 'excel']}
          variant="button"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Pending</p>
                <p className="text-2xl font-bold">{pendingBids.length}</p>
              </div>
              <Hourglass className="w-8 h-8 text-yellow-600" weight="duotone" />
            </div>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Accepted</p>
                <p className="text-2xl font-bold text-green-600">{acceptedBids.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" weight="duotone" />
            </div>
          </CardContent>
        </Card>

        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Total Value</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(bids.reduce((sum, { bid }) => sum + bid.amount, 0))}
                </p>
              </div>
              <CurrencyDollar className="w-8 h-8 text-primary" weight="duotone" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Bids */}
      {pendingBids.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
            Pending Bids ({pendingBids.length})
          </h3>
          <div className="space-y-4">
            {pendingBids.map(({ bid, job }) => (
              <motion.div
                key={bid.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
              >
                <Card style={{ backgroundColor: 'var(--card)' }} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                            {job.title}
                          </h4>
                          <Badge className={getStatusColor(bid.status)}>
                            {getStatusIcon(bid.status)}
                            <span className="ml-1 capitalize">{bid.status}</span>
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{job.address.city}, {job.address.state}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Bid submitted {new Date(bid.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        {bid.message && (
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {bid.message}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-3xl font-bold text-primary mb-1">
                          {formatCurrency(bid.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Timeline: {new Date(bid.timeline.start).toLocaleDateString()} - {new Date(bid.timeline.end).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <PushableButton
                        size="sm"
                        color="#008bf8"
                        onClick={() => {
                          // Navigate to job details
                          window.location.hash = `#jobs`;
                          // Trigger job selection
                          const event = new CustomEvent('selectJob', { detail: { jobId: job.id } });
                          window.dispatchEvent(event);
                        }}
                      >
                        View Job Details
                      </PushableButton>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Accepted Bids */}
      {acceptedBids.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
            Accepted Bids ({acceptedBids.length})
          </h3>
          <div className="space-y-4">
            {acceptedBids.map(({ bid, job }) => (
              <motion.div
                key={bid.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
              >
                <Card style={{ backgroundColor: 'var(--card)' }} className="hover:shadow-md transition-shadow border-green-500/20">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                            {job.title}
                          </h4>
                          <Badge className={getStatusColor(bid.status)}>
                            {getStatusIcon(bid.status)}
                            <span className="ml-1 capitalize">{bid.status}</span>
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{job.address.city}, {job.address.state}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Accepted {new Date(bid.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-3xl font-bold text-green-600 mb-1">
                          {formatCurrency(bid.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Job Status: {job.status}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <PushableButton
                        size="sm"
                        color="#008bf8"
                        onClick={() => {
                          window.location.hash = `#jobs`;
                          const event = new CustomEvent('selectJob', { detail: { jobId: job.id } });
                          window.dispatchEvent(event);
                        }}
                      >
                        View Job Details
                      </PushableButton>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected/Withdrawn Bids */}
      {rejectedBids.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
            Rejected/Withdrawn ({rejectedBids.length})
          </h3>
          <div className="space-y-4">
            {rejectedBids.map(({ bid, job }) => (
              <motion.div
                key={bid.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
              >
                <Card style={{ backgroundColor: 'var(--card)' }} className="opacity-75">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg font-bold" style={{ color: 'var(--card-foreground)' }}>
                            {job.title}
                          </h4>
                          <Badge className={getStatusColor(bid.status)}>
                            {getStatusIcon(bid.status)}
                            <span className="ml-1 capitalize">{bid.status}</span>
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{job.address.city}, {job.address.state}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-xl font-bold text-muted-foreground">
                          {formatCurrency(bid.amount)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

