import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, MapPin, Clock, CurrencyDollar, ChatCircle, PaperPlane, Calendar, 
  CheckCircle, Package, Toolbox, Star, ArrowLeft, Briefcase, User, 
  Video, Image as ImageIcon, FileText, Phone, Envelope, Warning, 
  ShieldCheck, TrendUp, Receipt, CreditCard, Bank,
  XCircle, Info, Play, Download, Eye, Sparkle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import type { Job, User as UserType, Bid } from '@/lib/types';
import { getCategoryById } from '@/types/service-categories';
import type { ServiceSelection } from '@/types/service-categories';
import { dataStore } from '@/lib/store';

interface JobDetailsScreenProps {
  job: Job;
  user: UserType;
  onClose: () => void;
  onBidClick?: () => void;
  onJobUpdated?: () => void;
}

// Seed data for demonstration
const generateSeedData = (currentJob: Job) => {
  const acceptedBid = currentJob.bids.find(b => b.status === 'accepted');
  const baseAmount = acceptedBid?.amount || currentJob.estimatedCost?.max || 10000;
  
  return {
    riskAssessment: {
      overallRisk: 'moderate' as 'low' | 'moderate' | 'high',
      score: 65,
      factors: [
        { 
          name: 'Weather Dependency', 
          level: 'moderate', 
          description: 'Outdoor work may be delayed by inclement weather',
          mitigation: 'Schedule buffer days and monitor weather forecasts'
        },
        { 
          name: 'Material Availability', 
          level: 'low', 
          description: 'Standard materials readily available',
          mitigation: 'Order materials 2 weeks in advance'
        },
        { 
          name: 'Permit Requirements', 
          level: currentJob.scope?.permitRequired ? 'high' : 'low',
          description: currentJob.scope?.permitRequired 
            ? 'Building permits required - may add 2-4 weeks to timeline'
            : 'No permits required for this project',
          mitigation: currentJob.scope?.permitRequired 
            ? 'Submit permit applications immediately upon acceptance'
            : 'No action needed'
        },
        { 
          name: 'Structural Complexity', 
          level: 'moderate',
          description: 'Standard construction techniques apply',
          mitigation: 'Follow established best practices and safety protocols'
        },
        {
          name: 'Accessibility',
          level: 'low',
          description: 'Standard site access available',
          mitigation: 'Coordinate with homeowner for site access'
        }
      ]
    },
    priceAnalysis: {
      totalBidAmount: baseAmount,
      breakdown: {
        materials: Math.round(baseAmount * 0.35),
        labor: Math.round(baseAmount * 0.45),
        equipment: Math.round(baseAmount * 0.10),
        permits: currentJob.scope?.permitRequired ? Math.round(baseAmount * 0.05) : 0,
        overhead: Math.round(baseAmount * 0.03),
        profit: Math.round(baseAmount * 0.02)
      },
      workIncluded: [
        'Complete project execution as specified',
        'All materials and supplies',
        'Professional installation and finishing',
        'Cleanup and debris removal',
        'Final inspection and walkthrough',
        currentJob.scope?.permitRequired ? 'Permit acquisition and filing' : null,
        '1-year workmanship warranty'
      ].filter(Boolean) as string[],
      workExcluded: [
        'Structural modifications beyond scope',
        'Landscaping or exterior improvements',
        'Electrical or plumbing work (unless specified)',
        'Furniture or fixture installation (unless specified)'
      ],
      marketComparison: {
        averagePrice: Math.round(baseAmount * 1.15),
        ourPrice: baseAmount,
        savings: Math.round(baseAmount * 0.15),
        percentile: 25 // Bottom 25% = competitive pricing
      }
    },
    paymentSchedule: acceptedBid ? {
      totalAmount: baseAmount,
      financeOption: 'installments' as 'full_payment' | 'installments' | 'financing',
      platformFeePerInstallment: 5, // $5 for first two draws, $20 for last
      installments: [
        {
          number: 1,
          amount: Math.round(baseAmount * 0.30),
          platformFee: 5, // $5 for first draw
          totalWithFee: Math.round(baseAmount * 0.30) + 5,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          status: 'pending' as 'pending' | 'paid' | 'overdue',
          description: 'Initial deposit to secure materials and schedule'
        },
        {
          number: 2,
          amount: Math.round(baseAmount * 0.40),
          platformFee: 5, // $5 for second draw
          totalWithFee: Math.round(baseAmount * 0.40) + 5,
          dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days
          status: 'pending' as 'pending' | 'paid' | 'overdue',
          description: 'Progress payment at 50% completion'
        },
        {
          number: 3,
          amount: Math.round(baseAmount * 0.30),
          platformFee: 20, // $20 for final draw
          totalWithFee: Math.round(baseAmount * 0.30) + 20,
          dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days
          status: 'pending' as 'pending' | 'paid' | 'overdue',
          description: 'Final payment upon completion and inspection'
        }
      ]
    } : null
  };
};

export function JobDetailsScreen({ job, user, onClose, onBidClick, onJobUpdated }: JobDetailsScreenProps) {
  const [activeTab, setActiveTab] = useState('details');
  const [currentJob, setCurrentJob] = useState(job);
  const isContractor = user.role === 'contractor' || user.role === 'subcontractor';
  const isHomeowner = user.role === 'homeowner';
  const hasMyBid = currentJob.bids.some(b => b.contractorId === user.id);
  const myBid = currentJob.bids.find(b => b.contractorId === user.id);
  const acceptedBid = currentJob.bids.find(b => b.status === 'accepted');

  // Refresh job data when it changes
  useEffect(() => {
    setCurrentJob(job);
  }, [job]);

  // Get service selection from job
  const jobService = (currentJob as any).serviceSelection as ServiceSelection | undefined;
  const serviceInfo = jobService ? (() => {
    const category = getCategoryById(jobService.categoryId);
    if (!category) return null;
    const subcategory = category.subcategories.find(s => s.id === jobService.subcategoryId);
    if (!subcategory) return null;
    return { category, subcategory, serviceName: subcategory.title };
  })() : null;

  // Generate seed data
  const seedData = useMemo(() => generateSeedData(currentJob), [currentJob]);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'urgent': return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      default: return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'moderate': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-600 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const handleAcceptBid = async (bid: Bid) => {
    if (!isHomeowner || currentJob.homeownerId !== user.id) {
      toast.error('Only the homeowner can accept bids.');
      return;
    }

    try {
      const updatedJob: Job = {
        ...currentJob,
        contractorId: bid.contractorId,
        status: 'assigned' as Job['status'],
        bids: currentJob.bids.map(b =>
          b.id === bid.id ? { ...b, status: 'accepted' as Bid['status'] } : { ...b, status: 'rejected' as Bid['status'] }
        ),
        updatedAt: new Date(),
      };
      await dataStore.saveJob(updatedJob);
      setCurrentJob(updatedJob);
      toast.success(`Bid from ${bid.contractor.name} accepted!`);
      if (onJobUpdated) onJobUpdated();
    } catch (error) {
      console.error('Failed to accept bid:', error);
      toast.error('Failed to accept bid. Please try again.');
    }
  };

  const handleMakePayment = (installmentNumber: number) => {
    // Navigate to payment screen with job and payment details
    if (onJobUpdated) {
      onJobUpdated(); // This will trigger parent to show payment screen
    }
    // In a real app, this would navigate to the payment screen with job context
    toast.info(`Processing Payment #${installmentNumber}...`);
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
                  {currentJob.title}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {currentJob.address.street}, {currentJob.address.city}, {currentJob.address.state} {currentJob.address.zip}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getUrgencyColor(currentJob.urgency)}>
                {currentJob.urgency === 'emergency' && '🚨 '}
                {currentJob.urgency}
              </Badge>
              <Badge variant="outline">
                {currentJob.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[95vw] 2xl:max-w-[1600px] mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-3xl grid-cols-4 mb-6" style={{ backgroundColor: 'var(--card)' }}>
            <TabsTrigger value="details">
              <Package className="w-4 h-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="bids">
              <Briefcase className="w-4 h-4 mr-2" />
              Bids ({currentJob.bids.length})
            </TabsTrigger>
            {acceptedBid && seedData.paymentSchedule && (
              <TabsTrigger value="payment">
                <CreditCard className="w-4 h-4 mr-2" />
                Payment
              </TabsTrigger>
            )}
            <TabsTrigger value="messages">
              <ChatCircle className="w-4 h-4 mr-2" />
              Messages ({currentJob.messages.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-3 space-y-6">
                {/* Video & Media - Prominent Display */}
                {(currentJob.videoUrl || currentJob.thumbnailUrl) && (
                  <Card style={{ backgroundColor: 'var(--card)' }} className="overflow-hidden">
                    <div className="p-0">
                      {currentJob.videoUrl ? (
                        <div className="relative">
                          <video 
                            src={currentJob.videoUrl} 
                            controls 
                            className="w-full"
                            style={{ maxHeight: '500px', objectFit: 'cover' }}
                          />
                          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                            <div className="flex items-center gap-2 text-white">
                              <Play className="w-4 h-4" weight="fill" />
                              <span className="text-sm font-medium">Job Video</span>
                            </div>
                          </div>
                        </div>
                      ) : currentJob.thumbnailUrl ? (
                        <div className="relative">
                          <img 
                            src={currentJob.thumbnailUrl} 
                            alt="Job thumbnail" 
                            className="w-full"
                            style={{ maxHeight: '500px', objectFit: 'cover' }}
                          />
                          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                            <div className="flex items-center gap-2 text-white">
                              <ImageIcon className="w-4 h-4" weight="fill" />
                              <span className="text-sm font-medium">Job Photo</span>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </Card>
                )}

                {/* Job Description */}
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-primary" weight="duotone" />
                      <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                        Job Description
                      </h2>
                    </div>
                    <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{currentJob.description}</p>
                  </div>
                </Card>

                {/* AI-Generated Scope - Enhanced */}
                {currentJob.scope && (
                  <Card style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkle className="w-5 h-5 text-primary" weight="duotone" />
                        <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                          AI-Generated Scope Analysis
                        </h2>
                        <Badge variant="outline" className="ml-auto">
                          Confidence: {Math.round(currentJob.scope.confidenceScore * 100)}%
                        </Badge>
                      </div>
                      
                      <div className="mb-4">
                        <p className="text-muted-foreground leading-relaxed">{currentJob.scope.summary}</p>
                      </div>

                      <Separator className="my-4" />

                      {/* Materials Breakdown */}
                      {currentJob.scope.materials && currentJob.scope.materials.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <Package className="w-5 h-5 text-primary" />
                            Materials Required
                          </h3>
                          <div className="space-y-3">
                            {currentJob.scope.materials.map((m, i) => (
                              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                                <div className="flex-1">
                                  <p className="font-medium">{m.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {m.quantity} {m.unit}
                                    {m.supplier && ` • Supplier: ${m.supplier}`}
                                  </p>
                                  {m.notes && (
                                    <p className="text-xs text-muted-foreground mt-1 italic">{m.notes}</p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">${m.estimatedCost.toLocaleString()}</p>
                                  {m.ordered && (
                                    <Badge variant="outline" className="text-xs mt-1">Ordered</Badge>
                                  )}
                                </div>
                              </div>
                            ))}
                              <div className="flex items-center justify-between pt-2 border-t font-semibold">
                              <span>Total Materials Cost</span>
                              <span>
                                ${currentJob.scope.materials.reduce((sum, m) => sum + m.estimatedCost, 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Labor Breakdown */}
                      {(currentJob.scope.laborHours || (currentJob.scope as any).labor) && (
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <Toolbox className="w-5 h-5 text-primary" />
                            Labor Requirements
                          </h3>
                          {currentJob.scope.laborHours && (
                            <div className="p-3 rounded-lg bg-muted/30 mb-3">
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Total Estimated Hours</span>
                                <span className="font-semibold">{currentJob.scope.laborHours} hours</span>
                              </div>
                            </div>
                          )}
                          {(currentJob.scope as any).labor && Array.isArray((currentJob.scope as any).labor) && (
                            <div className="space-y-2">
                              {(currentJob.scope as any).labor.map((l: any, i: number) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                                  <span>{l.role}</span>
                                  <span className="font-semibold">{l.hours} hours</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Recommendations */}
                      {currentJob.scope.recommendations && currentJob.scope.recommendations.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            Recommendations
                          </h3>
                          <ul className="space-y-2">
                            {currentJob.scope.recommendations.map((rec, i) => (
                              <li key={i} className="flex items-start gap-2 text-muted-foreground">
                                <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Warnings & Risks */}
                      {currentJob.scope.warningsAndRisks && currentJob.scope.warningsAndRisks.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                            <Warning className="w-5 h-5 text-orange-600" weight="duotone" />
                            Warnings & Risks
                          </h3>
                          <ul className="space-y-2">
                            {currentJob.scope.warningsAndRisks.map((warn, i) => (
                              <li key={i} className="flex items-start gap-2 text-orange-600">
                                <Warning className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                <span>{warn}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Permit Required */}
                      {currentJob.scope.permitRequired && (
                        <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-5 h-5 text-orange-600" />
                            <span className="font-semibold text-orange-600">Permit Required</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            This project requires building permits. Allow 2-4 weeks for permit processing.
                          </p>
                        </div>
                      )}

                      {/* Estimated Square Footage */}
                      {currentJob.scope.estimatedSquareFootage && (
                        <div className="mt-4 p-3 rounded-lg bg-muted/30">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Estimated Square Footage</span>
                            <span className="font-semibold">{currentJob.scope.estimatedSquareFootage.toLocaleString()} sq ft</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* Risk Assessment */}
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <ShieldCheck className="w-5 h-5 text-primary" weight="duotone" />
                      <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                        Risk Assessment
                      </h2>
                    </div>
                    
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Overall Risk Level</span>
                        <Badge className={getRiskLevelColor(seedData.riskAssessment.overallRisk)}>
                          {seedData.riskAssessment.overallRisk.toUpperCase()}
                        </Badge>
                      </div>
                      <Progress value={seedData.riskAssessment.score} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Risk Score: {seedData.riskAssessment.score}/100
                      </p>
                    </div>

                    <div className="space-y-4">
                      {seedData.riskAssessment.factors.map((factor, i) => (
                        <div key={i} className="p-4 rounded-lg border" style={{ borderColor: 'var(--border)' }}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{factor.name}</span>
                            <Badge variant="outline" className={getRiskLevelColor(factor.level)}>
                              {factor.level}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{factor.description}</p>
                          <div className="flex items-start gap-2 mt-2 p-2 rounded bg-muted/30">
                            <Info className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Mitigation:</span> {factor.mitigation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Price Analysis */}
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendUp className="w-5 h-5 text-primary" weight="duotone" />
                      <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                        Price Analysis
                      </h2>
                    </div>

                    {acceptedBid ? (
                      <>
                        <div className="mb-6 p-4 rounded-lg bg-primary/10 border border-primary/20">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-muted-foreground">Accepted Bid Amount</span>
                            <span className="text-2xl font-bold text-primary">
                              ${seedData.priceAnalysis.totalBidAmount.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h3 className="text-lg font-semibold mb-3">Cost Breakdown</h3>
                          <div className="space-y-2">
                            {Object.entries(seedData.priceAnalysis.breakdown).map(([key, value]) => (
                              value > 0 && (
                                <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                                  <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                  <span className="font-semibold">${value.toLocaleString()}</span>
                                </div>
                              )
                            ))}
                          </div>
                        </div>

                        <div className="mb-6">
                          <h3 className="text-lg font-semibold mb-3">Market Comparison</h3>
                          <div className="p-4 rounded-lg bg-muted/30 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Average Market Price</span>
                              <span className="font-semibold">${seedData.priceAnalysis.marketComparison.averagePrice.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Our Price</span>
                              <span className="font-semibold text-primary">${seedData.priceAnalysis.marketComparison.ourPrice.toLocaleString()}</span>
                            </div>
                            <Separator />
                            <div className="flex items-center justify-between">
                              <span className="font-medium">You Save</span>
                              <span className="font-bold text-green-600">${seedData.priceAnalysis.marketComparison.savings.toLocaleString()}</span>
                            </div>
                            <div className="mt-2">
                              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                                Top {seedData.priceAnalysis.marketComparison.percentile}% Most Competitive
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-muted-foreground text-center">
                          Price analysis will be available once a bid is accepted.
                        </p>
                      </div>
                    )}

                    <Separator className="my-6" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          Work Included
                        </h3>
                        <ul className="space-y-2">
                          {seedData.priceAnalysis.workIncluded.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                          <XCircle className="w-5 h-5 text-red-600" />
                          Work Excluded
                        </h3>
                        <ul className="space-y-2">
                          {seedData.priceAnalysis.workExcluded.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <XCircle className="w-4 h-4 mt-0.5 text-red-600 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Service Information */}
                {serviceInfo && (
                  <Card style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-6">
                      <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                        Service Category
                      </h2>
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
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-2 space-y-6">
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <div className="p-6 space-y-4">
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--card-foreground)' }}>
                      Job Information
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <CurrencyDollar className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Budget Range</p>
                          <p className="font-semibold">
                            ${(currentJob.estimatedCost?.min || 0).toLocaleString()} - ${(currentJob.estimatedCost?.max || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Estimated Time</p>
                          <p className="font-semibold">{currentJob.laborHours || 0} hours</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Posted</p>
                          <p className="font-semibold">
                            {new Date(currentJob.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {currentJob.scheduledStart && (
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Scheduled Start</p>
                            <p className="font-semibold">
                              {new Date(currentJob.scheduledStart).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Action Buttons */}
                {isContractor && !hasMyBid && (currentJob.status === 'posted' || currentJob.status === 'bidding') && (
                  <Card style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-6">
                      <PushableButton
                        size="lg"
                        fullWidth
                        onClick={() => {
                          if (onBidClick) {
                            onBidClick();
                          } else {
                            setActiveTab('bids');
                          }
                        }}
                        color="#008bf8"
                      >
                        <Briefcase className="w-5 h-5 mr-2" />
                        Submit Bid
                      </PushableButton>
                    </div>
                  </Card>
                )}

                {hasMyBid && myBid && (
                  <Card style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--card-foreground)' }}>
                        Your Bid
                      </h3>
                      <p className="text-2xl font-bold text-primary mb-2">
                        ${myBid.amount.toLocaleString()}
                      </p>
                      <Badge variant={myBid.status === 'accepted' ? 'default' : 'secondary'}>
                        {myBid.status}
                      </Badge>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="bids" className="space-y-4">
            {currentJob.bids.length === 0 ? (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-12 text-center">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Bids Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first contractor to submit a bid for this job
                  </p>
                  {isContractor && !hasMyBid && (currentJob.status === 'posted' || currentJob.status === 'bidding') && (
                    <PushableButton
                      onClick={() => {
                        if (onBidClick) {
                          onBidClick();
                        } else {
                          setActiveTab('bids');
                        }
                      }}
                      color="#008bf8"
                    >
                      Submit Bid
                    </PushableButton>
                  )}
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {currentJob.bids
                  .sort((a, b) => a.amount - b.amount)
                  .map((bid) => (
                    <Card key={bid.id} style={{ backgroundColor: 'var(--card)' }}>
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-12 h-12">
                              <AvatarFallback>
                                {bid.contractor?.name?.charAt(0).toUpperCase() || 'C'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold">{bid.contractor?.name || 'Contractor'}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Star className="w-4 h-4 text-yellow-500" weight="fill" />
                                <span className="text-sm text-muted-foreground">
                                  {bid.contractor?.rating?.toFixed(1) || 'N/A'} • {bid.contractor?.completedJobs || 0} jobs
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                Submitted {new Date(bid.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">
                              ${bid.amount.toLocaleString()}
                            </p>
                            <Badge variant={bid.status === 'accepted' ? 'default' : 'secondary'} className="mt-2">
                              {bid.status}
                            </Badge>
                          </div>
                        </div>
                        
                        {bid.message && (
                          <div className="mb-4 p-4 rounded-lg bg-muted/30">
                            <p className="text-sm text-muted-foreground">{bid.message}</p>
                          </div>
                        )}

                        {bid.breakdown && (
                          <div className="mb-4 p-4 rounded-lg bg-muted/30">
                            <p className="text-sm font-semibold mb-2">Bid Breakdown:</p>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Materials:</span>
                                <span className="font-medium">${bid.breakdown.materials.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Labor:</span>
                                <span className="font-medium">${bid.breakdown.labor.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Overhead:</span>
                                <span className="font-medium">${bid.breakdown.overhead.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Profit:</span>
                                <span className="font-medium">${bid.breakdown.profit.toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(bid.timeline.start).toLocaleDateString()} - {new Date(bid.timeline.end).toLocaleDateString()}
                          </span>
                        </div>

                        {isHomeowner && currentJob.homeownerId === user.id && bid.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              onClick={() => toast.info('Bid rejected')}
                            >
                              Reject
                            </Button>
                            <PushableButton
                              onClick={() => handleAcceptBid(bid)}
                              color="#008bf8"
                              className="flex-1"
                            >
                              Accept Bid
                            </PushableButton>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>

          {/* Payment Schedule Tab */}
          {acceptedBid && seedData.paymentSchedule && (
            <TabsContent value="payment" className="space-y-6">
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="w-5 h-5 text-primary" weight="duotone" />
                    <h2 className="text-xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                      Payment Schedule
                    </h2>
                  </div>

                  <div className="mb-6 p-4 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Total Job Amount</span>
                      <span className="text-2xl font-bold text-primary">
                        ${seedData.paymentSchedule.totalAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Platform Fees</span>
                      <span className="text-lg font-bold text-primary">
                        ${(seedData.paymentSchedule.installments.length > 0 ? (seedData.paymentSchedule.installments.slice(0, 2).reduce((sum: number, inst: any) => sum + (inst.platformFee || 5), 0) + (seedData.paymentSchedule.installments[2]?.platformFee || 20)) : 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-primary/20">
                      <span className="text-sm font-semibold">Total to Pay</span>
                      <span className="text-xl font-bold text-primary">
                        ${(seedData.paymentSchedule.totalAmount + (seedData.paymentSchedule.installments.length * (seedData.paymentSchedule.platformFeePerInstallment || 20))).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {seedData.paymentSchedule.installments.length} payment installments • $5 platform fee for first two draws, $20 for final draw
                    </p>
                  </div>

                  <div className="space-y-4">
                    {seedData.paymentSchedule.installments.map((installment, i) => (
                      <Card key={i} style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-muted-foreground">
                                  Payment #{installment.number}
                                </span>
                                <Badge 
                                  variant={installment.status === 'paid' ? 'default' : installment.status === 'overdue' ? 'destructive' : 'secondary'}
                                >
                                  {installment.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">{installment.description}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-primary">
                                ${(installment as any).totalWithFee?.toLocaleString() || installment.amount.toLocaleString()}
                              </p>
                              {(installment as any).platformFee && (
                                <p className="text-xs text-muted-foreground">
                                  Job: ${installment.amount.toLocaleString()} + Platform: ${(installment as any).platformFee}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                Due: {new Date(installment.dueDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          {installment.status === 'pending' && isHomeowner && (
                            <PushableButton
                              size="sm"
                              fullWidth
                              onClick={() => handleMakePayment(installment.number)}
                              color="#008bf8"
                              className="mt-2"
                            >
                              <CreditCard className="w-4 h-4 mr-2" />
                              Make Payment
                            </PushableButton>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>

                  <div className="mt-6 p-4 rounded-lg bg-muted/30">
                    <div className="flex items-start gap-2">
                      <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium mb-1">Payment Protection</p>
                        <p>
                          All payments are held in escrow until work milestones are completed and approved. 
                          This protects both you and the contractor.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          )}

          <TabsContent value="messages" className="space-y-4">
            {currentJob.messages.length === 0 ? (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-12 text-center">
                  <ChatCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Messages Yet</h3>
                  <p className="text-muted-foreground">
                    Start a conversation about this job
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {currentJob.messages.map((message) => (
                  <Card key={message.id} style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>
                            {message.senderName?.charAt(0).toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-semibold">{message.senderName || 'User'}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(message.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
}
