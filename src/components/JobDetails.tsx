import { useState } from 'react';
import { X, MapPin, Clock, CurrencyDollar, ChatCircle, PaperPlane, Calendar, CheckCircle, Package, Toolbox, Star, Target, ChartBar, TrendUp, Lightbulb } from '@phosphor-icons/react';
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
import type { Job, User, Bid, Message } from '@/lib/types';
import { getServiceInfo } from '@/types/service-categories';
import type { ServiceSelection } from '@/types/service-categories';

interface JobDetailsProps {
  job: Job;
  user: User;
  onClose: () => void;
  onJobUpdated: () => void;
  onJobSelect?: (job: Job) => void;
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

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{job.title}</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className={`grid w-full ${(isMyJob || isHomeowner) && job.status === 'in_progress' ? 'grid-cols-4' : 'grid-cols-3'}`}>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="bids">
              Bids ({job.bids.length})
            </TabsTrigger>
            <TabsTrigger value="messages">
              Messages ({job.messages.length})
            </TabsTrigger>
            {(isMyJob || isHomeowner) && job.status === 'in_progress' && (
              <TabsTrigger value="updates">
                Updates
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            {/* Market Insights Card */}
            <JobInsightsCard job={job} />

            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{job.description}</p>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Job Details</h3>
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
                <h3 className="text-lg font-semibold mb-3">Status</h3>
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
                  <h3 className="text-lg font-semibold mb-3">AI-Generated Scope</h3>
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

            {/* Comprehensive Bid Strategy Panel - 50x Depth */}
            {isContractor && !hasMyBid && job.status === 'posted' && (
              <>
                <Separator />
                <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                  <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                    <Target className="w-6 h-6 text-primary" />
                    Bid Strategy & Analysis
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Comprehensive analysis to help you submit the optimal bid
                  </p>

                  {/* Market Analysis */}
                  {job.bids.length > 0 && (
                    <div className="mb-6 p-4 bg-card rounded-lg border">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <ChartBar className="w-4 h-4" />
                        Competitive Analysis
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground mb-1">Lowest Bid</div>
                          <div className="font-bold text-lg">
                            ${Math.min(...job.bids.map(b => b.amount)).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground mb-1">Average Bid</div>
                          <div className="font-bold text-lg">
                            ${Math.round(job.bids.reduce((sum, b) => sum + b.amount, 0) / job.bids.length).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground mb-1">Highest Bid</div>
                          <div className="font-bold text-lg">
                            ${Math.max(...job.bids.map(b => b.amount)).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground mb-1">Bid Spread</div>
                          <div className="font-bold text-lg">
                            ${(Math.max(...job.bids.map(b => b.amount)) - Math.min(...job.bids.map(b => b.amount))).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t">
                        <div className="text-sm text-muted-foreground mb-2">Competition Level</div>
                        <Badge variant={job.bids.length >= 5 ? 'destructive' : job.bids.length >= 2 ? 'secondary' : 'default'}>
                          {job.bids.length >= 5 ? 'High' : job.bids.length >= 2 ? 'Medium' : 'Low'} Competition ({job.bids.length} bids)
                        </Badge>
                      </div>
                    </div>
                  )}

                  {/* Win Probability Calculator */}
                  <div className="mb-6 p-4 bg-card rounded-lg border">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <TrendUp className="w-4 h-4" />
                      Win Probability Calculator
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="strategyBid">Test Your Bid Amount</Label>
                        <Input
                          id="strategyBid"
                          type="number"
                          value={bidAmount}
                          onChange={(e) => {
                            setBidAmount(e.target.value);
                          }}
                          className="font-mono text-lg"
                          placeholder={job.estimatedCost?.min?.toString()}
                        />
                      </div>
                      {bidAmount && parseFloat(bidAmount) > 0 && (() => {
                        const testBid = parseFloat(bidAmount);
                        const avgBid = job.bids.length > 0 
                          ? job.bids.reduce((sum, b) => sum + b.amount, 0) / job.bids.length 
                          : job.estimatedCost?.max || 0;
                        const lowestBid = job.bids.length > 0 
                          ? Math.min(...job.bids.map(b => b.amount)) 
                          : 0;
                        const winProb = job.bids.length === 0 ? 0.85 : 
                          testBid <= lowestBid * 1.05 ? 0.90 :
                          testBid <= lowestBid * 1.15 ? 0.75 :
                          testBid <= avgBid ? 0.60 :
                          testBid <= avgBid * 1.2 ? 0.40 : 0.20;
                        const margin = ((testBid - (job.estimatedCost?.min || 0)) / testBid) * 100;
                        return (
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium">Estimated Win Probability</span>
                              <span className={`text-2xl font-bold ${
                                winProb >= 0.7 ? 'text-green-600' :
                                winProb >= 0.5 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {(winProb * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div className="h-3 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all ${
                                  winProb >= 0.7 ? 'bg-green-500' :
                                  winProb >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${winProb * 100}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Estimated Margin</span>
                              <span className={`font-semibold ${
                                margin > 20 ? 'text-green-600' :
                                margin > 10 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {margin.toFixed(1)}%
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Position</span>
                              <Badge variant={
                                testBid < avgBid * 0.9 ? 'default' :
                                testBid > avgBid * 1.1 ? 'outline' : 'secondary'
                              }>
                                {testBid < avgBid * 0.9 ? 'Below Market' :
                                 testBid > avgBid * 1.1 ? 'Premium' : 'Competitive'}
                              </Badge>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Quick Bid Suggestions */}
                  {job.bids.length > 0 && (
                    <div className="mb-6 p-4 bg-card rounded-lg border">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Suggested Bid Strategies
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {(() => {
                          const avgBid = job.bids.reduce((sum, b) => sum + b.amount, 0) / job.bids.length;
                          const strategies = [
                            { 
                              name: 'Aggressive', 
                              bid: Math.max(job.estimatedCost?.min || 0, avgBid * 0.85),
                              desc: 'Higher win chance, lower margin',
                              color: 'border-orange-500 bg-orange-50 dark:bg-orange-950'
                            },
                            { 
                              name: 'Balanced', 
                              bid: Math.max(job.estimatedCost?.min || 0, avgBid * 0.95),
                              desc: 'Optimal balance',
                              color: 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                            },
                            { 
                              name: 'Premium', 
                              bid: Math.max(job.estimatedCost?.min || 0, avgBid * 1.15),
                              desc: 'Lower win chance, higher margin',
                              color: 'border-purple-500 bg-purple-50 dark:bg-purple-950'
                            }
                          ];
                          return strategies.map(strategy => (
                            <div
                              key={strategy.name}
                              className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:scale-105 ${strategy.color}`}
                              onClick={() => setBidAmount(Math.round(strategy.bid).toString())}
                            >
                              <div className="font-semibold mb-1">{strategy.name}</div>
                              <div className="text-lg font-bold mb-1">${Math.round(strategy.bid).toLocaleString()}</div>
                              <div className="text-xs text-muted-foreground">{strategy.desc}</div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  )}
                </Card>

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
                      {job.estimatedCost && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Budget range: ${job.estimatedCost.min.toLocaleString()} - ${job.estimatedCost.max.toLocaleString()}
                        </p>
                      )}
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
              <div className="space-y-4">
                {job.bids.map(bid => (
                  <Card key={bid.id} className="p-6 hover:border-primary/50 transition-colors">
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
                          </div>
                          {isHomeowner && bid.status === 'pending' && job.status === 'posted' && (
                            <Button onClick={() => handleAcceptBid(bid.id)} disabled={submitting} size="lg">
                              Accept Bid
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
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

          {(isMyJob || isHomeowner) && job.status === 'in_progress' && (
            <TabsContent value="updates">
              <JobUpdatesPanel job={job} user={user} onUpdate={onJobUpdated} />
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
