import { useState, useMemo } from 'react';
import { X, MapPin, Clock, CurrencyDollar, ChatCircle, PaperPlane, Calendar, CheckCircle, Package, Toolbox, Star, Scales, ChartBar, ClockClockwise, ArrowsClockwise, TrendingDown, TrendingUp, FileText, Download } from '@phosphor-icons/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { dataStore } from '@/lib/store';
import { JobFeedbackModal } from '@/components/JobFeedbackModal';
import { InvoiceUploader } from '@/components/InvoiceUploader';
import { JobUpdatesPanel } from '@/components/JobUpdatesPanel';
import { JobInsightsCard } from '@/components/JobInsightsCard';
import { SimilarJobsCard } from '@/components/SimilarJobsCard';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import type { Job, User, Bid, Message } from '@/lib/types';
import { getServiceInfo } from '@/types/service-categories';
import type { ServiceSelection } from '@/types/service-categories';
// Depth Pack v2.0 - Trust & Safety
import { DisputeCenter } from './Support/DisputeCenter';
import { ScopeAnalyzerPro } from './Intelligence/ScopeAnalyzerPro';
import { PricingAssistant } from './Intelligence/PricingAssistant';
import { SmartMatching } from './Intelligence/SmartMatching';

interface JobDetailsProps {
  job: Job;
  user: User;
  onClose: () => void;
  onJobUpdated: () => void;
  onJobSelect?: (job: Job) => void;
}

export interface JobComment {
  id: string;
  jobId: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  timestamp: Date;
  replies?: JobComment[];
}

export function JobDetails({ job, user, onClose, onJobUpdated, onJobSelect }: JobDetailsProps) {
  const [activeTab, setActiveTab] = useState('details');
  const [bidAmount, setBidAmount] = useState((job.estimatedCost?.min || 0).toString());
  const [bidMessage, setBidMessage] = useState('');
  const [bidTimeline, setBidTimeline] = useState({ start: '', end: '' });
  const [messageText, setMessageText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [actualCost, setActualCost] = useState('');
  const [actualMaterialsCost, setActualMaterialsCost] = useState('');
  const [actualLaborHours, setActualLaborHours] = useState('');
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [serviceBidFields, setServiceBidFields] = useState<Record<string, any>>({});
  const [comments, setComments] = useState<JobComment[]>((job as any).comments || []);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showComparisonMatrix, setShowComparisonMatrix] = useState(false);
  const [selectedBidsForComparison, setSelectedBidsForComparison] = useState<Set<string>>(new Set());
  const [bidHistory, setBidHistory] = useState<Record<string, any[]>>({});
  const [showBidAnalytics, setShowBidAnalytics] = useState(false);

  // Get service selection from job
  const jobService = (job as any).serviceSelection as ServiceSelection | undefined;

  const isContractor = user.role === 'contractor';
  const isHomeowner = user.role === 'homeowner';
  const hasMyBid = job.bids.some(b => b.contractorId === user.id);
  const myBid = job.bids.find(b => b.contractorId === user.id);
  const isMyJob = job.contractorId === user.id;

  const handleSubmitBid = async () => {
    if (!bidAmount || !bidMessage || !bidTimeline.start || !bidTimeline.end) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const bid: Bid = {
        id: 'bid-' + Date.now(),
        jobId: job.id,
        contractorId: user.id,
        contractor: {
          name: user.name,
          rating: user.contractorProfile?.rating || 0,
          completedJobs: user.contractorProfile?.completedJobs || 0,
          avatar: user.avatar,
          hourlyRate: user.contractorProfile?.hourlyRate || 0
        },
        amount: parseFloat(bidAmount),
        timeline: {
          start: new Date(bidTimeline.start),
          end: new Date(bidTimeline.end)
        },
        message: bidMessage,
        status: 'pending',
        createdAt: new Date(),
        breakdown: {
          materials: serviceBidFields.materialsCost || 0,
          labor: serviceBidFields.laborCost || 0,
          overhead: serviceBidFields.overhead || 0,
          profit: serviceBidFields.profit || 0
        }
      };

      // Add service-specific fields to bid data
      (bid as any).serviceFields = serviceBidFields;

      await dataStore.addBidToJob(job.id, bid);
      
      await dataStore.addNotification({
        id: 'notif-' + Date.now(),
        userId: job.homeownerId,
        type: 'bid_received',
        title: 'New Bid Received',
        message: `${user.name} submitted a bid of $${bidAmount} for "${job.title}"`,
        data: { jobId: job.id, bidId: bid.id },
        read: false,
        createdAt: new Date()
      });

      toast.success('Bid submitted successfully!');
      onJobUpdated();
      onClose();
    } catch (error) {
      toast.error('Failed to submit bid');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptBid = async (bidId: string) => {
    setSubmitting(true);
    try {
      await dataStore.acceptBid(job.id, bidId);
      
      const acceptedBid = job.bids.find(b => b.id === bidId);
      if (acceptedBid) {
        await dataStore.addNotification({
          id: 'notif-' + Date.now(),
          userId: acceptedBid.contractorId,
          type: 'bid_accepted',
          title: 'Bid Accepted!',
          message: `Your bid of $${acceptedBid.amount} for "${job.title}" was accepted!`,
          data: { jobId: job.id },
          read: false,
          createdAt: new Date()
        });
      }

      toast.success('Bid accepted! Job assigned to contractor.');
      onJobUpdated();
      onClose();
    } catch (error) {
      toast.error('Failed to accept bid');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;

    try {
      const message: Message = {
        id: 'msg-' + Date.now(),
        jobId: job.id,
        senderId: user.id,
        senderName: user.name,
        senderRole: user.role,
        content: messageText,
        timestamp: new Date(),
        read: false
      };

      await dataStore.addMessageToJob(job.id, message);
      setMessageText('');
      toast.success('Message sent');
      onJobUpdated();
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleMarkComplete = async () => {
    if (!actualCost || !actualMaterialsCost || !actualLaborHours) {
      toast.error('Please fill in all completion details');
      return;
    }

    setSubmitting(true);
    try {
      const updatedJob = await dataStore.getJobById(job.id);
      if (!updatedJob) throw new Error('Job not found');

      updatedJob.status = 'completed';
      updatedJob.completedAt = new Date();
      updatedJob.actualCost = parseFloat(actualCost);
      updatedJob.updatedAt = new Date();

      await dataStore.saveJob(updatedJob);

      toast.success('Job marked as completed!');
      setShowCompletionForm(false);
      
      // FIXED: Show feedback modal if job has predictionId (from AI analysis)
      if (job.predictionId) {
        setShowFeedbackModal(true);
      } else {
        onJobUpdated();
        onClose();
      }
    } catch (error) {
      console.error('Failed to mark job complete:', error);
      toast.error('Failed to mark job as complete');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackClose = () => {
    setShowFeedbackModal(false);
    onJobUpdated();
    onClose();
  };

  const handleStartJob = async () => {
    setSubmitting(true);
    try {
      const updatedJob = await dataStore.getJobById(job.id);
      if (!updatedJob) throw new Error('Job not found');

      updatedJob.status = 'in_progress';
      updatedJob.updatedAt = new Date();

      await dataStore.saveJob(updatedJob);
      toast.success('Job started!');
      onJobUpdated();
    } catch (error) {
      console.error('Failed to start job:', error);
      toast.error('Failed to start job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    setSubmitting(true);
    try {
      const comment: JobComment = {
        id: `comment-${Date.now()}`,
        jobId: job.id,
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        content: newComment.trim(),
        timestamp: new Date(),
        replies: []
      };

      const updatedComments = [...comments, comment];
      setComments(updatedComments);
      
      // Save to job
      const updatedJob = await dataStore.getJobById(job.id);
      if (updatedJob) {
        (updatedJob as any).comments = updatedComments;
        await dataStore.saveJob(updatedJob);
      }
      
      setNewComment('');
      toast.success('Comment added');
      onJobUpdated();
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;
    
    setSubmitting(true);
    try {
      const reply: JobComment = {
        id: `reply-${Date.now()}`,
        jobId: job.id,
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        content: replyText.trim(),
        timestamp: new Date()
      };

      const updatedComments = comments.map(comment => 
        comment.id === commentId
          ? { ...comment, replies: [...(comment.replies || []), reply] }
          : comment
      );
      
      setComments(updatedComments);
      
      // Save to job
      const updatedJob = await dataStore.getJobById(job.id);
      if (updatedJob) {
        (updatedJob as any).comments = updatedComments;
        await dataStore.saveJob(updatedJob);
      }
      
      setReplyText('');
      setReplyingTo(null);
      toast.success('Reply added');
      onJobUpdated();
    } catch (error) {
      toast.error('Failed to add reply');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{job.title}</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`flex flex-wrap gap-2 w-full ${(isMyJob || isHomeowner) && job.status === 'in_progress' ? '' : ''}`}>
            <TabsTrigger value="details" className="flex-shrink-0">
              Details
              <HelpIcon
                content="View complete job information including description, location, timeline, and requirements."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="bids" className="flex-shrink-0">
              Bids ({job.bids.length})
              <HelpIcon
                content={isContractor ? "View all bids submitted on this job. Compare your bid with others and see if you're the best match." : "Review all contractor bids. Compare prices, timelines, and contractor profiles to select the best match."}
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="messages" className="flex-shrink-0">
              Messages ({job.messages.length})
              <HelpIcon
                content="Communicate directly with the homeowner/contractor. Ask questions, share updates, and coordinate the project."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="comments" className="flex-shrink-0">
              Comments ({comments.length})
              <HelpIcon
                content="Public comments and discussions about this job posting. Share insights, ask questions, or provide feedback."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            {(isMyJob || isHomeowner) && job.status === 'in_progress' && (
              <TabsTrigger value="updates" className="flex-shrink-0">
                Updates
                <HelpIcon
                  content="Track project progress, view photos, and see milestone updates from the contractor."
                  variant="tooltip"
                  size="sm"
                  className="ml-1"
                />
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            {isContractor && !hasMyBid && (
              <div className="mb-4">
                <FeatureExplanation
                  title="Submit Your Bid"
                  description="Review the job details carefully and submit a competitive bid. Include your timeline, breakdown, and why you're the best fit."
                  features={[
                    "Review job requirements and location",
                    "Set your bid amount and timeline",
                    "Add a personalized message",
                    "Include service-specific details",
                    "Submit and track your bid status"
                  ]}
                  linkTo="#help"
                  linkText="Learn about bidding"
                  variant="tip"
                  defaultOpen={false}
                />
              </div>
            )}
            {/* Market Insights Card */}
            <JobInsightsCard job={job} />

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">Description</h3>
                <HelpIcon
                  content="Complete job description including requirements, expectations, and any special instructions from the homeowner."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <p className="text-muted-foreground">{job.description}</p>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">Job Details</h3>
                  <HelpIcon
                    content="Key job information including location, estimated time, and budget range. Use this to plan your bid."
                    variant="tooltip"
                    size="sm"
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">
                        {job.address.street}, {job.address.city}, {job.address.state} {job.address.zip}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Estimated Time</p>
                      <p className="text-sm text-muted-foreground">{job.laborHours || 0} hours</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <CurrencyDollar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Budget Range</p>
                      <p className="text-sm text-muted-foreground">
                        ${(job.estimatedCost?.min || 0).toLocaleString()} - ${(job.estimatedCost?.max || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">Status</h3>
                  <HelpIcon
                    content="Current job status, urgency level, and when it was posted. Urgent jobs may require faster response times."
                    variant="tooltip"
                    size="sm"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Current Status</p>
                    <Badge>{job.status.replace('_', ' ')}</Badge>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium mb-1">Urgency</p>
                    <Badge variant={job.urgency === 'emergency' ? 'destructive' : 'secondary'}>
                      {job.urgency}
                    </Badge>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium mb-1">Posted</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {job.scope && (
              <>
                <Separator />
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold">AI-Generated Scope</h3>
                    <HelpIcon
                      content="AI-analyzed scope of work including materials needed, labor estimates, and cost breakdown. Review and adjust as needed for your bid."
                      variant="tooltip"
                      size="sm"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{job.scope.summary}</p>
                  
                  {job.scope.materials.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Materials Needed:</p>
                      <div className="space-y-1">
                        {job.scope.materials.map((m, i) => (
                          <div key={i} className="text-sm text-muted-foreground">
                            • {m.name} - {m.quantity} {m.unit} (${m.estimatedCost})
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Depth Pack v2.0 - AI Pricing Assistant */}
            {isContractor && !hasMyBid && job.status === 'posted' && (
              <PricingAssistant
                serviceType={jobService?.service || 'general'}
                region={`${job.address.city}, ${job.address.state}`}
                currentPrice={parseFloat(bidAmount) || 0}
                onPriceSuggestion={(price) => setBidAmount(price.toString())}
              />
            )}

            {/* Depth Pack v2.0 - Smart Matching */}
            {isHomeowner && job.status === 'posted' && (
              <SmartMatching
                jobId={job.id}
                matchQuality={85}
                matchFactors={[
                  'Service type matches contractor specialty',
                  'Location within service area',
                  'High contractor rating (4.8+)',
                  'Fast response time history'
                ]}
              />
            )}

            {isContractor && !hasMyBid && job.status === 'posted' && (
              <>
                <Separator />
                <Card className="p-6 bg-accent/5">
                  <h3 className="text-lg font-semibold mb-4">Submit Your Bid</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="bidAmount">Bid Amount ($)</Label>
                      <Input
                        id="bidAmount"
                        type="number"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={bidTimeline.start}
                          onChange={(e) => setBidTimeline({ ...bidTimeline, start: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="endDate">End Date</Label>
                        <Input
                          id="endDate"
                          type="date"
                          value={bidTimeline.end}
                          onChange={(e) => setBidTimeline({ ...bidTimeline, end: e.target.value })}
                        />
                      </div>
                    </div>

                    {/* Service-Specific Bid Fields */}
                    {jobService && getServiceSpecificBidFields(jobService, serviceBidFields, setServiceBidFields)}
                    
                    <div>
                      <Label htmlFor="bidMessage">Message to Homeowner</Label>
                      <Textarea
                        id="bidMessage"
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        placeholder="Describe your approach, experience with similar jobs, etc."
                        rows={4}
                      />
                    </div>
                    
                    <PushableButton 
                      onClick={handleSubmitBid} 
                      disabled={submitting}
                      fullWidth
                      size="lg"
                      color="#008bf8"
                    >
                      {submitting ? 'Submitting...' : 'Submit Bid'}
                    </PushableButton>
                  </div>
                </Card>
              </>
            )}

            {hasMyBid && myBid && (
              <>
                <Separator />
                <Card className="p-6 bg-primary/5">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-primary" weight="fill" />
                    <h3 className="text-lg font-semibold">Your Bid</h3>
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-bold font-mono">${myBid.amount.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">{myBid.message}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Start: {new Date(myBid.timeline.start).toLocaleDateString()}</span>
                      <span>End: {new Date(myBid.timeline.end).toLocaleDateString()}</span>
                    </div>
                    <Badge>{myBid.status}</Badge>
                  </div>
                </Card>
              </>
            )}

            {isContractor && isMyJob && job.status === 'assigned' && (
              <>
                <Separator />
                <Card className="p-6 bg-secondary/5 border-secondary/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Ready to Start?</h3>
                      <p className="text-sm text-muted-foreground">
                        Begin working on this job
                      </p>
                    </div>
                    <PushableButton onClick={handleStartJob} disabled={submitting} size="lg" color="#6b7280">
                      <Toolbox className="w-5 h-5 mr-2" weight="fill" />
                      Start Job
                    </PushableButton>
                  </div>
                </Card>
              </>
            )}

            {isContractor && isMyJob && (job.status === 'assigned' || job.status === 'in_progress') && !showCompletionForm && (
              <>
                <Separator />
                <Card className="p-6 bg-accent/5 border-accent/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">Ready to Complete?</h3>
                      <p className="text-sm text-muted-foreground">
                        Mark this job as complete and provide feedback to help AI learn
                      </p>
                    </div>
                    <PushableButton onClick={() => setShowCompletionForm(true)} size="lg" color="#008bf8">
                      <CheckCircle className="w-5 h-5 mr-2" weight="fill" />
                      Mark Complete
                    </PushableButton>
                  </div>
                </Card>
              </>
            )}

            {showCompletionForm && (
              <>
                <Separator />
                <Card className="p-6 bg-accent/5">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Toolbox className="w-5 h-5 text-accent" weight="duotone" />
                    Job Completion Details
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="actualCost">Final Total Cost ($)</Label>
                      <Input
                        id="actualCost"
                        type="number"
                        value={actualCost}
                        onChange={(e) => setActualCost(e.target.value)}
                        placeholder="5000"
                        className="font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Total amount charged to customer
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="actualMaterialsCost">Materials Cost ($)</Label>
                      <Input
                        id="actualMaterialsCost"
                        type="number"
                        value={actualMaterialsCost}
                        onChange={(e) => setActualMaterialsCost(e.target.value)}
                        placeholder="2000"
                        className="font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Total spent on materials for this job
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="actualLaborHours">Actual Labor Hours</Label>
                      <Input
                        id="actualLaborHours"
                        type="number"
                        value={actualLaborHours}
                        onChange={(e) => setActualLaborHours(e.target.value)}
                        placeholder="24"
                        className="font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Total hours worked on this job
                      </p>
                    </div>

                    <InvoiceUploader jobId={job.id} />
                    
                    <div className="flex gap-3 pt-2">
                      <PushableButton 
                        onClick={() => setShowCompletionForm(false)}
                        size="md"
                        color="#ffffff"
                        className="flex-1 border-2 border-primary text-primary"
                      >
                        Cancel
                      </PushableButton>
                      <PushableButton 
                        onClick={handleMarkComplete}
                        disabled={submitting || !actualCost || !actualMaterialsCost || !actualLaborHours}
                        size="md"
                        color="#008bf8"
                        className="flex-1"
                      >
                        {submitting ? 'Completing...' : 'Complete Job'}
                      </PushableButton>
                    </div>
                  </div>
                </Card>
              </>
            )}

            {/* Similar Jobs - Only show if we have a way to select them */}
            {onJobSelect && (
              <>
                <Separator />
                <SimilarJobsCard job={job} onJobSelect={(similarJob) => {
                  onClose();
                  setTimeout(() => onJobSelect(similarJob), 100);
                }} />
              </>
            )}
          </TabsContent>

          <TabsContent value="bids" className="space-y-4">
            {job.bids.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No bids yet</p>
              </Card>
            ) : (
              <>
                {/* Enhanced Bid Management Header */}
                <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2 border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                      <Scales className="w-5 h-5 text-blue-600" />
                      <h3 className="font-bold text-lg">Bid Comparison</h3>
                      <Badge variant="secondary">{job.bids.length} bids received</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedBidsForComparison.size >= 2 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowComparisonMatrix(true)}
                        >
                          <Scales className="w-4 h-4 mr-2" />
                          Compare ({selectedBidsForComparison.size})
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowBidAnalytics(true)}
                      >
                        <ChartBar className="w-4 h-4 mr-2" />
                        Analytics
                      </Button>
                      {isHomeowner && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const csv = job.bids.map(b => [
                              b.id,
                              b.contractor.name,
                              b.amount,
                              b.contractor.rating,
                              b.contractor.completedJobs,
                              new Date(b.createdAt).toLocaleDateString(),
                              b.status
                            ]).join('\n');
                            const blob = new Blob([csv], { type: 'text/csv' });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `bids-${job.id}-${new Date().toISOString().split('T')[0]}.csv`;
                            link.click();
                            URL.revokeObjectURL(url);
                            toast.success('Bids exported');
                          }}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Export
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Bid Analytics Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
                    <div>
                      <Label className="text-xs text-muted-foreground">Average Bid</Label>
                      <p className="text-lg font-bold">
                        ${Math.round(job.bids.reduce((sum, b) => sum + b.amount, 0) / job.bids.length).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Lowest Bid</Label>
                      <p className="text-lg font-bold text-green-600">
                        ${Math.min(...job.bids.map(b => b.amount)).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Highest Bid</Label>
                      <p className="text-lg font-bold text-red-600">
                        ${Math.max(...job.bids.map(b => b.amount)).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Bid Range</Label>
                      <p className="text-lg font-bold">
                        ${(Math.max(...job.bids.map(b => b.amount)) - Math.min(...job.bids.map(b => b.amount))).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </Card>

                <div className="space-y-4">
                  {job.bids.map(bid => {
                    const bidHistoryForBid = bidHistory[bid.id] || [];
                    const hasHistory = bidHistoryForBid.length > 0;
                    return (
                      <Card 
                        key={bid.id} 
                        className={`p-6 hover:border-primary/50 transition-colors ${
                          selectedBidsForComparison.has(bid.id) ? 'ring-2 ring-primary' : ''
                        }`}
                      >
                        <div className="absolute top-2 left-2">
                          <input
                            type="checkbox"
                            checked={selectedBidsForComparison.has(bid.id)}
                            onChange={(e) => {
                              setSelectedBidsForComparison(prev => {
                                const next = new Set(prev);
                                if (e.target.checked) {
                                  next.add(bid.id);
                                } else {
                                  next.delete(bid.id);
                                }
                                return next;
                              });
                            }}
                            className="w-5 h-5 rounded border-2 border-primary text-primary"
                          />
                        </div>
                        <div className="flex items-start gap-4">
                      <div className="relative flex-shrink-0">
                        <Avatar className="w-14 h-14 border-2 border-border">
                          <AvatarImage src={bid.contractor.avatar} alt={bid.contractor.name} />
                          <AvatarFallback className="bg-primary/10 text-primary font-bold">
                            {bid.contractor.name[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {bid.contractor.rating >= 90 && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-accent rounded-full border-2 border-card flex items-center justify-center">
                            <CheckCircle className="w-3 h-3 text-white" weight="fill" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-lg">{bid.contractor.name}</h4>
                              <Badge variant={bid.status === 'accepted' ? 'default' : 'secondary'} className="text-xs">
                                {bid.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-accent" weight="fill" />
                                <span className="font-semibold">{bid.contractor.rating}</span>
                                <span className="text-muted-foreground">/100</span>
                              </div>
                              <div className="h-4 w-px bg-border"></div>
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <CheckCircle className="w-4 h-4" />
                                <span>{bid.contractor.completedJobs} jobs completed</span>
                              </div>
                              <div className="h-4 w-px bg-border"></div>
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <CurrencyDollar className="w-4 h-4" />
                                <span>${bid.contractor.hourlyRate}/hr</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-3xl font-bold font-mono">${bid.amount.toLocaleString()}</p>
                            {bid.breakdown && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Labor: ${bid.breakdown.labor.toLocaleString()} • Materials: ${bid.breakdown.materials.toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{bid.message}</p>
                        
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>Start: {new Date(bid.timeline.start).toLocaleDateString()}</span>
                              </div>
                              <span>•</span>
                              <span>End: {new Date(bid.timeline.end).toLocaleDateString()}</span>
                              {hasHistory && (
                                <>
                                  <span>•</span>
                                  <div className="flex items-center gap-1">
                                    <ClockClockwise className="w-4 h-4" />
                                    <span>{bidHistoryForBid.length} revision{bidHistoryForBid.length !== 1 ? 's' : ''}</span>
                                  </div>
                                </>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {isHomeowner && bid.status === 'pending' && job.status === 'posted' && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      // Simulate negotiation/counter-offer
                                      toast.info('Counter-offer feature coming soon');
                                    }}
                                  >
                                    <ArrowsClockwise className="w-4 h-4 mr-2" />
                                    Negotiate
                                  </Button>
                                  <Button onClick={() => handleAcceptBid(bid.id)} disabled={submitting} size="lg">
                                    Accept Bid
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Negotiation History */}
                          {hasHistory && (
                            <div className="mt-4 pt-4 border-t">
                              <div className="flex items-center gap-2 mb-2">
                                <ClockClockwise className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm font-semibold">Negotiation History</span>
                              </div>
                              <div className="space-y-2 max-h-32 overflow-y-auto">
                                {bidHistoryForBid.map((revision, idx) => (
                                  <div key={idx} className="text-xs bg-muted/50 p-2 rounded">
                                    <div className="flex items-center justify-between">
                                      <span className="font-semibold">
                                        {revision.type === 'counter' ? 'Counter-offer' : 'Original bid'}: ${revision.amount?.toLocaleString()}
                                      </span>
                                      <span className="text-muted-foreground">
                                        {revision.date ? new Date(revision.date).toLocaleDateString() : 'N/A'}
                                      </span>
                                    </div>
                                    {revision.message && (
                                      <p className="text-muted-foreground mt-1">{revision.message}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                  })}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="messages" className="space-y-4">
            <Card className="p-4 max-h-96 overflow-y-auto">
              {job.messages.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No messages yet</p>
              ) : (
                <div className="space-y-4">
                  {job.messages.map(msg => (
                    <div 
                      key={msg.id} 
                      className={`p-3 rounded-lg ${
                        msg.senderId === user.id 
                          ? 'bg-primary/10 ml-8' 
                          : 'bg-muted mr-8'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold">{msg.senderName}</span>
                        <Badge variant="outline" className="text-xs">{msg.senderRole}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm">{msg.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-4">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={3}
                  className="flex-1"
                />
                <Button onClick={handleSendMessage} size="icon" className="flex-shrink-0">
                  <PaperPlane className="w-5 h-5" weight="fill" />
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="comments" className="space-y-4">
            <div className="space-y-4">
              {comments.length === 0 ? (
                <Card className="p-8 text-center">
                  <ChatCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" weight="duotone" />
                  <p className="text-muted-foreground mb-2">No comments yet</p>
                  <p className="text-sm text-muted-foreground">Be the first to comment on this job posting</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {comments.map(comment => (
                    <Card key={comment.id} className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="w-10 h-10 flex-shrink-0">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {comment.userName[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{comment.userName}</span>
                            <Badge variant="outline" className="text-xs">{comment.userRole}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(comment.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-foreground mb-2">{comment.content}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7"
                            onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                          >
                            Reply
                          </Button>
                          {replyingTo === comment.id && (
                            <div className="mt-2 flex gap-2">
                              <Input
                                placeholder="Write a reply..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                className="text-sm"
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleAddReply(comment.id);
                                  }
                                }}
                              />
                              <Button size="sm" onClick={() => handleAddReply(comment.id)}>
                                Post
                              </Button>
                            </div>
                          )}
                          {comment.replies && comment.replies.length > 0 && (
                            <div className="mt-3 ml-4 space-y-2 border-l-2 border-border pl-3">
                              {comment.replies.map(reply => (
                                <div key={reply.id} className="flex items-start gap-2">
                                  <Avatar className="w-8 h-8 flex-shrink-0">
                                    <AvatarFallback className="bg-muted text-xs">
                                      {reply.userName[0]?.toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-semibold text-xs">{reply.userName}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {new Date(reply.timestamp).toLocaleString()}
                                      </span>
                                    </div>
                                    <p className="text-xs text-foreground">{reply.content}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <Card className="p-4">
              <div className="space-y-2">
                <Label>Add a comment</Label>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Share your thoughts, ask questions, or provide insights..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleAddComment} 
                    disabled={!newComment.trim() || submitting}
                    size="icon"
                    className="flex-shrink-0 h-auto"
                  >
                    <PaperPlane className="w-5 h-5" weight="fill" />
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          {(isMyJob || isHomeowner) && job.status === 'in_progress' && (
            <TabsContent value="updates">
              <JobUpdatesPanel job={job} user={user} onUpdate={onJobUpdated} />
            </TabsContent>
          )}

          {/* Depth Pack v2.0 - Dispute Resolution */}
          {(job.status === 'completed' || job.status === 'in_progress') && (
            <TabsContent value="support" className="space-y-4">
              <DisputeCenter
                jobId={job.id}
                userRole={user.role as 'homeowner' | 'contractor'}
              />
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>

      {showFeedbackModal && job.scope && job.predictionId && (
        <JobFeedbackModal
          open={showFeedbackModal}
          onClose={handleFeedbackClose}
          job={job}
          prediction={job.scope}
          actualCost={parseFloat(actualCost)}
          actualMaterialsCost={parseFloat(actualMaterialsCost)}
          actualLaborHours={parseFloat(actualLaborHours)}
        />
      )}

      {/* Bid Comparison Matrix Modal */}
      {showComparisonMatrix && selectedBidsForComparison.size >= 2 && (
        <Dialog open={showComparisonMatrix} onOpenChange={setShowComparisonMatrix}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Scales className="w-6 h-6" />
                Bid Comparison Matrix
              </DialogTitle>
            </DialogHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-semibold sticky left-0 bg-background z-10">Criteria</th>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      return bid ? (
                        <th key={bidId} className="text-left p-3 min-w-[250px]">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={bid.contractor.avatar} />
                              <AvatarFallback>{bid.contractor.name[0]?.toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-bold">{bid.contractor.name}</div>
                              <div className="text-xs text-muted-foreground">Rating: {bid.contractor.rating}/100</div>
                            </div>
                          </div>
                        </th>
                      ) : null;
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3 font-semibold">Bid Amount</td>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      const isLowest = bid && bid.amount === Math.min(...Array.from(selectedBidsForComparison).map(id => job.bids.find(b => b.id === id)?.amount || Infinity));
                      return bid ? (
                        <td key={bidId} className={`p-3 ${isLowest ? 'bg-green-50 dark:bg-green-950/20' : ''}`}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold">${bid.amount.toLocaleString()}</span>
                            {isLowest && <Badge className="bg-green-500">Lowest</Badge>}
                          </div>
                        </td>
                      ) : null;
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-semibold">Timeline</td>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      return bid ? (
                        <td key={bidId} className="p-3">
                          <div className="text-sm">
                            <div>{new Date(bid.timeline.start).toLocaleDateString()} - {new Date(bid.timeline.end).toLocaleDateString()}</div>
                            <div className="text-xs text-muted-foreground">
                              {Math.ceil((new Date(bid.timeline.end).getTime() - new Date(bid.timeline.start).getTime()) / (1000 * 60 * 60 * 24))} days
                            </div>
                          </div>
                        </td>
                      ) : null;
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-semibold">Contractor Rating</td>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      const isHighest = bid && bid.contractor.rating === Math.max(...Array.from(selectedBidsForComparison).map(id => job.bids.find(b => b.id === id)?.contractor.rating || 0));
                      return bid ? (
                        <td key={bidId} className={`p-3 ${isHighest ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}>
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-accent" weight="fill" />
                            <span className="font-bold">{bid.contractor.rating}/100</span>
                            {isHighest && <Badge variant="secondary">Highest</Badge>}
                          </div>
                        </td>
                      ) : null;
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-semibold">Experience</td>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      return bid ? (
                        <td key={bidId} className="p-3">
                          <div className="text-sm">
                            {bid.contractor.completedJobs} jobs completed
                          </div>
                        </td>
                      ) : null;
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-semibold">Hourly Rate</td>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      return bid ? (
                        <td key={bidId} className="p-3">
                          <div className="text-sm font-semibold">${bid.contractor.hourlyRate}/hr</div>
                        </td>
                      ) : null;
                    })}
                  </tr>
                  {Array.from(selectedBidsForComparison).some(bidId => {
                    const bid = job.bids.find(b => b.id === bidId);
                    return bid?.breakdown;
                  }) && (
                    <tr className="border-b">
                      <td className="p-3 font-semibold">Cost Breakdown</td>
                      {Array.from(selectedBidsForComparison).map(bidId => {
                        const bid = job.bids.find(b => b.id === bidId);
                        return bid ? (
                          <td key={bidId} className="p-3">
                            {bid.breakdown ? (
                              <div className="text-xs space-y-1">
                                <div>Labor: ${bid.breakdown.labor.toLocaleString()}</div>
                                <div>Materials: ${bid.breakdown.materials.toLocaleString()}</div>
                                <div>Overhead: ${bid.breakdown.overhead.toLocaleString()}</div>
                                <div>Profit: ${bid.breakdown.profit.toLocaleString()}</div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </td>
                        ) : null;
                      })}
                    </tr>
                  )}
                  <tr className="border-b">
                    <td className="p-3 font-semibold">Message</td>
                    {Array.from(selectedBidsForComparison).map(bidId => {
                      const bid = job.bids.find(b => b.id === bidId);
                      return bid ? (
                        <td key={bidId} className="p-3">
                          <p className="text-sm text-muted-foreground line-clamp-3">{bid.message}</p>
                        </td>
                      ) : null;
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedBidsForComparison(new Set())}>
                Clear Selection
              </Button>
              <Button onClick={() => setShowComparisonMatrix(false)}>Close</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Bid Analytics Modal */}
      {showBidAnalytics && (
        <Dialog open={showBidAnalytics} onOpenChange={setShowBidAnalytics}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <ChartBar className="w-6 h-6" />
                Bid Analytics
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4">
                  <Label className="text-xs text-muted-foreground">Total Bids</Label>
                  <p className="text-2xl font-bold">{job.bids.length}</p>
                </Card>
                <Card className="p-4">
                  <Label className="text-xs text-muted-foreground">Average</Label>
                  <p className="text-2xl font-bold">
                    ${Math.round(job.bids.reduce((sum, b) => sum + b.amount, 0) / job.bids.length).toLocaleString()}
                  </p>
                </Card>
                <Card className="p-4">
                  <Label className="text-xs text-muted-foreground">Median</Label>
                  <p className="text-2xl font-bold">
                    ${job.bids.sort((a, b) => a.amount - b.amount)[Math.floor(job.bids.length / 2)]?.amount.toLocaleString() || '0'}
                  </p>
                </Card>
                <Card className="p-4">
                  <Label className="text-xs text-muted-foreground">Spread</Label>
                  <p className="text-2xl font-bold">
                    ${(Math.max(...job.bids.map(b => b.amount)) - Math.min(...job.bids.map(b => b.amount))).toLocaleString()}
                  </p>
                </Card>
              </div>

              <Card className="p-6">
                <h4 className="font-bold mb-4">Bid Distribution</h4>
                <div className="space-y-3">
                  {job.bids
                    .sort((a, b) => a.amount - b.amount)
                    .map((bid, idx) => {
                      const maxBid = Math.max(...job.bids.map(b => b.amount));
                      const minBid = Math.min(...job.bids.map(b => b.amount));
                      const percentage = maxBid > minBid 
                        ? ((bid.amount - minBid) / (maxBid - minBid)) * 100 
                        : 50;
                      return (
                        <div key={bid.id}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-semibold">{bid.contractor.name}</span>
                            <span className="text-sm font-bold">${bid.amount.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </Card>

              <Card className="p-6">
                <h4 className="font-bold mb-4">Timeline Analysis</h4>
                <div className="grid grid-cols-2 gap-4">
                  {job.bids.map(bid => {
                    const days = Math.ceil((new Date(bid.timeline.end).getTime() - new Date(bid.timeline.start).getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <div key={bid.id} className="text-sm">
                        <div className="font-semibold">{bid.contractor.name}</div>
                        <div className="text-muted-foreground">{days} days</div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  );
}

// Helper function to render service-specific bid fields
function getServiceSpecificBidFields(
  serviceSelection: ServiceSelection,
  fields: Record<string, any>,
  setFields: (fields: Record<string, any>) => void
) {
  const service = serviceSelection.service.toLowerCase();
  const categoryId = serviceSelection.categoryId;

  // Roofing bid fields
  if (service.includes('roofing') || categoryId === 'structural' || categoryId === 'exterior-lifestyle') {
    if (service.includes('roof')) {
      return (
        <div className="space-y-4 pt-4 border-t">
          <Label className="text-sm font-semibold">Roofing-Specific Details</Label>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="shingle-type">Shingle Type</Label>
              <Select
                value={fields.shingleType || ''}
                onValueChange={(v) => setFields({ ...fields, shingleType: v })}
              >
                <SelectTrigger id="shingle-type">
                  <SelectValue placeholder="Select shingle type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asphalt-3tab">Asphalt 3-Tab</SelectItem>
                  <SelectItem value="asphalt-architectural">Asphalt Architectural</SelectItem>
                  <SelectItem value="metal">Metal</SelectItem>
                  <SelectItem value="tile">Tile</SelectItem>
                  <SelectItem value="slate">Slate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="warranty-years">Warranty (Years)</Label>
              <Input
                id="warranty-years"
                type="number"
                placeholder="e.g., 20"
                value={fields.warrantyYears || ''}
                onChange={(e) => setFields({ ...fields, warrantyYears: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label htmlFor="color-options">Color Options</Label>
              <Input
                id="color-options"
                placeholder="e.g., Charcoal, Slate Gray"
                value={fields.colorOptions || ''}
                onChange={(e) => setFields({ ...fields, colorOptions: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="material-choice">Material Choice</Label>
              <Input
                id="material-choice"
                placeholder="e.g., Premium shingles"
                value={fields.materialChoice || ''}
                onChange={(e) => setFields({ ...fields, materialChoice: e.target.value })}
              />
            </div>
          </div>
        </div>
      );
    }
  }

  // Plumbing bid fields
  if (categoryId === 'plumbing' || service.includes('plumb')) {
    return (
      <div className="space-y-4 pt-4 border-t">
        <Label className="text-sm font-semibold">Plumbing-Specific Details</Label>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="parts-needed">Parts Needed</Label>
            <Textarea
              id="parts-needed"
              placeholder="List required parts..."
              value={fields.partsNeeded || ''}
              onChange={(e) => setFields({ ...fields, partsNeeded: e.target.value })}
              rows={3}
            />
          </div>
          <div>
            <Label htmlFor="emergency-fee">Emergency Fee ($)</Label>
            <Input
              id="emergency-fee"
              type="number"
              placeholder="0"
              value={fields.emergencyFee || ''}
              onChange={(e) => setFields({ ...fields, emergencyFee: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Label htmlFor="warranty-terms">Warranty Terms</Label>
            <Input
              id="warranty-terms"
              placeholder="e.g., 1 year parts & labor"
              value={fields.warrantyTerms || ''}
              onChange={(e) => setFields({ ...fields, warrantyTerms: e.target.value })}
            />
          </div>
        </div>
      </div>
    );
  }

  // Electrical bid fields
  if (categoryId === 'electrical' || categoryId === 'hvac' || service.includes('electr')) {
    return (
      <div className="space-y-4 pt-4 border-t">
        <Label className="text-sm font-semibold">Electrical-Specific Details</Label>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="permit-included"
              checked={fields.permitIncluded || false}
              onCheckedChange={(checked) => setFields({ ...fields, permitIncluded: checked })}
            />
            <Label htmlFor="permit-included" className="cursor-pointer">
              Permit Included
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="inspection-scheduled"
              checked={fields.inspectionScheduled || false}
              onCheckedChange={(checked) => setFields({ ...fields, inspectionScheduled: checked })}
            />
            <Label htmlFor="inspection-scheduled" className="cursor-pointer">
              Inspection Scheduled
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="code-compliant"
              checked={fields.codeCompliant || false}
              onCheckedChange={(checked) => setFields({ ...fields, codeCompliant: checked })}
            />
            <Label htmlFor="code-compliant" className="cursor-pointer">
              Code Compliant
            </Label>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
