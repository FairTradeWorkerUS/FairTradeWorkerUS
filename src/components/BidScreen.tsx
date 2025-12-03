import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Briefcase, CurrencyDollar, Calendar, FileText, 
  CheckCircle, X, Clock, MapPin, CreditCard, TrendUp, Info,
  Calculator, Receipt, Sparkle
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
  
  // Bid breakdown fields
  const [materialsCost, setMaterialsCost] = useState('');
  const [laborCost, setLaborCost] = useState('');
  const [equipmentCost, setEquipmentCost] = useState('');
  const [overheadCost, setOverheadCost] = useState('');
  const [profitMargin, setProfitMargin] = useState('15'); // Default 15%

  // Get service selection from job
  const jobService = (job as any).serviceSelection as ServiceSelection | undefined;
  const serviceInfo = jobService ? (() => {
    const category = getCategoryById(jobService.categoryId);
    if (!category) return null;
    const subcategory = category.subcategories.find(s => s.id === jobService.subcategoryId);
    if (!subcategory) return null;
    return { category, subcategory, serviceName: subcategory.title };
  })() : null;

  // Calculate payment schedule preview
  const paymentSchedulePreview = useMemo(() => {
    const amount = parseFloat(bidAmount) || 0;
    if (amount <= 0) return null;

    return {
      totalAmount: amount,
      installments: [
        {
          number: 1,
          amount: Math.round(amount * 0.30),
          dueDate: bidTimeline.start ? new Date(bidTimeline.start) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          description: 'Initial deposit (30%)'
        },
        {
          number: 2,
          amount: Math.round(amount * 0.40),
          dueDate: bidTimeline.start ? new Date(new Date(bidTimeline.start).getTime() + 14 * 24 * 60 * 60 * 1000) : new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          description: 'Progress payment (40%)'
        },
        {
          number: 3,
          amount: Math.round(amount * 0.30),
          dueDate: bidTimeline.end || new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
          description: 'Final payment (30%)'
        }
      ]
    };
  }, [bidAmount, bidTimeline]);

  // Calculate breakdown totals
  const breakdownTotal = useMemo(() => {
    const materials = parseFloat(materialsCost) || 0;
    const labor = parseFloat(laborCost) || 0;
    const equipment = parseFloat(equipmentCost) || 0;
    const overhead = parseFloat(overheadCost) || 0;
    const profit = parseFloat(profitMargin) || 0;
    
    const subtotal = materials + labor + equipment + overhead;
    const profitAmount = subtotal * (profit / 100);
    
    return {
      materials,
      labor,
      equipment,
      overhead,
      profit: profitAmount,
      total: subtotal + profitAmount
    };
  }, [materialsCost, laborCost, equipmentCost, overheadCost, profitMargin]);

  // Auto-calculate bid amount from breakdown
  const handleBreakdownChange = () => {
    if (breakdownTotal.total > 0) {
      setBidAmount(breakdownTotal.total.toFixed(2));
    }
  };

  const handleSubmitBid = async () => {
    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      toast.error('Please enter a valid bid amount');
      return;
    }

    if (!bidTimeline.start || !bidTimeline.end) {
      toast.error('Please select start and end dates');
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
        timeline: {
          start: new Date(bidTimeline.start),
          end: new Date(bidTimeline.end),
        },
        breakdown: {
          materials: breakdownTotal.materials,
          labor: breakdownTotal.labor,
          overhead: breakdownTotal.overhead,
          profit: breakdownTotal.profit,
        },
      };

      const updatedJob = {
        ...job,
        bids: [...job.bids, newBid],
        status: job.status === 'posted' ? 'bidding' : job.status,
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
      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
      className="fixed inset-0 z-50 bg-background overflow-y-auto"
      style={{ backgroundColor: 'var(--background)', willChange: 'opacity' }}
    >
      {/* Header */}
      <div className="border-b sticky top-0 z-10 bg-background backdrop-blur-sm" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 py-4">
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
      <div className="max-w-[95vw] 2xl:max-w-[1600px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-3 space-y-6">
            {/* Bid Amount */}
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <div className="p-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <CurrencyDollar className="w-5 h-5 text-primary" weight="duotone" />
                    <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                      Bid Amount
                    </h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="bidAmount" className="text-base font-semibold">
                        Total Bid Amount ($)
                      </Label>
                      <div className="relative mt-2">
                        <CurrencyDollar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          id="bidAmount"
                          type="number"
                          value={bidAmount}
                          onChange={(e) => setBidAmount(e.target.value)}
                          className="pl-10 text-2xl font-mono"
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
                  </div>
                </div>
              </div>
            </Card>

            {/* Bid Breakdown */}
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <div className="p-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Calculator className="w-5 h-5 text-primary" weight="duotone" />
                    <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                      Bid Breakdown (Optional)
                    </h2>
                    <Badge variant="outline" className="ml-auto">Auto-calculates total</Badge>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="materialsCost">Materials Cost ($)</Label>
                        <Input
                          id="materialsCost"
                          type="number"
                          value={materialsCost}
                          onChange={(e) => {
                            setMaterialsCost(e.target.value);
                            handleBreakdownChange();
                          }}
                          placeholder="0.00"
                          min={0}
                          step={0.01}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="laborCost">Labor Cost ($)</Label>
                        <Input
                          id="laborCost"
                          type="number"
                          value={laborCost}
                          onChange={(e) => {
                            setLaborCost(e.target.value);
                            handleBreakdownChange();
                          }}
                          placeholder="0.00"
                          min={0}
                          step={0.01}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="equipmentCost">Equipment & Tools ($)</Label>
                        <Input
                          id="equipmentCost"
                          type="number"
                          value={equipmentCost}
                          onChange={(e) => {
                            setEquipmentCost(e.target.value);
                            handleBreakdownChange();
                          }}
                          placeholder="0.00"
                          min={0}
                          step={0.01}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="overheadCost">Overhead & Admin ($)</Label>
                        <Input
                          id="overheadCost"
                          type="number"
                          value={overheadCost}
                          onChange={(e) => {
                            setOverheadCost(e.target.value);
                            handleBreakdownChange();
                          }}
                          placeholder="0.00"
                          min={0}
                          step={0.01}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="profitMargin">Profit Margin (%)</Label>
                      <Input
                        id="profitMargin"
                        type="number"
                        value={profitMargin}
                        onChange={(e) => {
                          setProfitMargin(e.target.value);
                          handleBreakdownChange();
                        }}
                        placeholder="15"
                        min={0}
                        max={100}
                        step={0.1}
                        className="mt-2"
                      />
                    </div>

                    {breakdownTotal.total > 0 && (
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Materials:</span>
                            <span className="font-medium">${breakdownTotal.materials.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Labor:</span>
                            <span className="font-medium">${breakdownTotal.labor.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Equipment:</span>
                            <span className="font-medium">${breakdownTotal.equipment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Overhead:</span>
                            <span className="font-medium">${breakdownTotal.overhead.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Profit ({profitMargin}%):</span>
                            <span className="font-medium">${breakdownTotal.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between text-lg font-bold">
                            <span>Total:</span>
                            <span className="text-primary">${breakdownTotal.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Message */}
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <div className="p-6 space-y-6">
                <div>
                  <Label htmlFor="bidMessage" className="text-base font-semibold">
                    Message to Homeowner
                  </Label>
                  <Textarea
                    id="bidMessage"
                    value={bidMessage}
                    onChange={(e) => setBidMessage(e.target.value)}
                    placeholder="Tell the homeowner why you're the right contractor for this job. Highlight your experience, approach, and what makes your bid stand out..."
                    rows={8}
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {bidMessage.length}/1000 characters
                  </p>
                </div>
              </div>
            </Card>

            {getServiceSpecificBidFields()}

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
                disabled={submitting || !bidAmount || !bidTimeline.start || !bidTimeline.end}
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
          <div className="lg:col-span-2 space-y-6">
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

            {/* Payment Schedule Preview */}
            {paymentSchedulePreview && (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="w-5 h-5 text-primary" weight="duotone" />
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--card-foreground)' }}>
                      Payment Schedule Preview
                    </h3>
                  </div>
                  
                  <div className="mb-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Total Amount</span>
                      <span className="text-xl font-bold text-primary">
                        ${paymentSchedulePreview.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {paymentSchedulePreview.installments.map((installment, i) => (
                      <div key={i} className="p-3 rounded-lg bg-muted/30">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">Payment #{installment.number}</span>
                          <span className="text-lg font-bold text-primary">
                            ${installment.amount.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">{installment.description}</p>
                        <p className="text-xs text-muted-foreground">
                          Due: {new Date(installment.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 p-3 rounded-lg bg-muted/30">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-muted-foreground">
                        Payments are held in escrow and released upon milestone completion.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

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

            {/* AI Scope Preview */}
            {job.scope && (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkle className="w-5 h-5 text-primary" weight="duotone" />
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--card-foreground)' }}>
                      AI Scope Summary
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                    {job.scope.summary}
                  </p>
                  {job.scope.materials && job.scope.materials.length > 0 && (
                    <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                      <p className="text-xs text-muted-foreground mb-1">Materials Required:</p>
                      <p className="text-xs font-medium">{job.scope.materials.length} items</p>
                    </div>
                  )}
                  {job.scope.laborHours && (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground mb-1">Estimated Hours:</p>
                      <p className="text-xs font-medium">{job.scope.laborHours} hours</p>
                    </div>
                  )}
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
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>Be competitive but realistic with your pricing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>Highlight your relevant experience and certifications</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>Provide a clear, realistic timeline</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>Include warranties or guarantees</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>Break down costs for transparency</span>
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
