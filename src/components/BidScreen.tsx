import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Briefcase, CurrencyDollar, Calendar, FileText, 
  CheckCircle, X, Clock, MapPin
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { dataStore } from '@/lib/store';
import type { Job, User, Bid } from '@/lib/types';
import { getCategoryById } from '@/types/service-categories';
import type { ServiceSelection } from '@/types/service-categories';

interface BidScreenProps {
  job: Job;
  user: User;
  onClose: () => void;
  onBidSubmitted?: () => void;
}

export function BidScreen({ job, user, onClose, onBidSubmitted }: BidScreenProps) {
  const [bidAmount, setBidAmount] = useState((job.estimatedCost?.min || 0).toString());
  const [bidMessage, setBidMessage] = useState('');
  const [bidTimeline, setBidTimeline] = useState({ start: '', end: '' });
  const [submitting, setSubmitting] = useState(false);
  const [serviceBidFields, setServiceBidFields] = useState<Record<string, any>>({});

  // Get service selection from job
  const jobService = (job as any).serviceSelection as ServiceSelection | undefined;
  // Get service info from category and subcategory IDs
  const serviceInfo = jobService ? (() => {
    const category = getCategoryById(jobService.categoryId);
    if (!category) return null;
    const subcategory = category.subcategories.find(s => s.id === jobService.subcategoryId);
    if (!subcategory) return null;
    return { category, subcategory, serviceName: subcategory.title };
  })() : null;

  const handleSubmitBid = async () => {
    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      toast.error('Please enter a valid bid amount');
      return;
    }

    setSubmitting(true);
    try {
      const newBid: Bid = {
        id: `bid-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        contractor: {
          name: user.name,
          rating: user.contractorProfile?.rating || 0,
          completedJobs: user.contractorProfile?.completedJobs || 0,
          hourlyRate: user.contractorProfile?.hourlyRate || 0,
        },
        amount: parseFloat(bidAmount),
        message: bidMessage,
        status: 'pending',
        createdAt: new Date(),
        timeline: bidTimeline.start && bidTimeline.end ? {
          start: new Date(bidTimeline.start),
          end: new Date(bidTimeline.end),
        } : {
          start: new Date(),
          end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 7 days from now
        },
      };

      // Add bid to job
      const updatedJob = {
        ...job,
        bids: [...job.bids, newBid],
      };

      await dataStore.saveJob(updatedJob);
      toast.success('Bid submitted successfully!');
      
      if (onBidSubmitted) {
        onBidSubmitted();
      } else {
        onClose();
      }
    } catch (error) {
      console.error('Failed to submit bid:', error);
      toast.error('Failed to submit bid. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getServiceSpecificBidFields = () => {
    if (!jobService || !serviceInfo) return null;

    // Add service-specific fields based on category
    return (
      <div className="space-y-4">
        <Separator />
        <div>
          <Label className="text-sm font-semibold mb-2 block">
            Service-Specific Details
          </Label>
          <p className="text-xs text-muted-foreground mb-3">
            Additional information for {serviceInfo.subcategory.title}
          </p>
          
          {/* Example fields - customize based on service category */}
          <div className="space-y-3">
            <div>
              <Label htmlFor="materials">Materials Included</Label>
              <Textarea
                id="materials"
                placeholder="List materials you'll provide..."
                value={serviceBidFields.materials || ''}
                onChange={(e) => setServiceBidFields({ ...serviceBidFields, materials: e.target.value })}
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="warranty">Warranty Period</Label>
              <Input
                id="warranty"
                type="text"
                placeholder="e.g., 1 year, 2 years"
                value={serviceBidFields.warranty || ''}
                onChange={(e) => setServiceBidFields({ ...serviceBidFields, warranty: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background"
      style={{ backgroundColor: 'var(--background)' }}
    >
      {/* Header */}
      <div className="border-b sticky top-0 z-10 bg-background" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <PushableButton size="sm" onClick={onClose} color="#6b7280">
                <ArrowLeft className="w-5 h-5" />
              </PushableButton>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                  Submit Bid
                </h1>
                <p className="text-sm text-muted-foreground mt-1">{job.title}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <div className="p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                    Bid Details
                  </h2>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="bidAmount" className="text-base font-semibold">
                        Bid Amount ($)
                      </Label>
                      <div className="relative mt-2">
                        <CurrencyDollar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="bidAmount"
                          type="number"
                          value={bidAmount}
                          onChange={(e) => setBidAmount(e.target.value)}
                          className="pl-10 text-lg font-mono"
                          placeholder="0.00"
                          min={0}
                          step={0.01}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Budget range: ${(job.estimatedCost?.min || 0).toLocaleString()} - ${(job.estimatedCost?.max || 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startDate">Estimated Start Date</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={bidTimeline.start}
                          onChange={(e) => setBidTimeline({ ...bidTimeline, start: e.target.value })}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="endDate">Estimated Completion Date</Label>
                        <Input
                          id="endDate"
                          type="date"
                          value={bidTimeline.end}
                          onChange={(e) => setBidTimeline({ ...bidTimeline, end: e.target.value })}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="bidMessage" className="text-base font-semibold">
                        Message to Homeowner
                      </Label>
                      <Textarea
                        id="bidMessage"
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        placeholder="Tell the homeowner why you're the right contractor for this job..."
                        rows={6}
                        className="mt-2"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {bidMessage.length}/500 characters
                      </p>
                    </div>

                    {getServiceSpecificBidFields()}
                  </div>
                </div>
              </div>
            </Card>

            {/* Submit Button */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <PushableButton
                size="lg"
                onClick={handleSubmitBid}
                disabled={submitting || !bidAmount}
                color="#008bf8"
                className="flex-1"
              >
                {submitting ? (
                  <>
                    <Clock className="w-5 h-5 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Submit Bid
                  </>
                )}
              </PushableButton>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--card-foreground)' }}>
                  Job Summary
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="text-sm font-semibold">
                        {job.address.city}, {job.address.state}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <CurrencyDollar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Budget Range</p>
                      <p className="text-sm font-semibold">
                        ${(job.estimatedCost?.min || 0).toLocaleString()} - ${(job.estimatedCost?.max || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Estimated Time</p>
                      <p className="text-sm font-semibold">{job.laborHours || 0} hours</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Current Bids</p>
                      <p className="text-sm font-semibold">{job.bids.length} bids</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {serviceInfo && (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--card-foreground)' }}>
                    Service Category
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Category</p>
                      <p className="font-semibold">{serviceInfo.category.title}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Subcategory</p>
                      <p className="font-semibold">{serviceInfo.subcategory.title}</p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <Card style={{ backgroundColor: 'var(--card)' }}>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--card-foreground)' }}>
                  Tips for a Great Bid
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Be competitive but realistic with your pricing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Highlight your relevant experience</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Provide a clear timeline</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Include any warranties or guarantees</span>
                  </li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

