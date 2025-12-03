import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, MapPin, Clock, CurrencyDollar, ChatCircle, PaperPlane, Calendar, 
  CheckCircle, Package, Toolbox, Star, ArrowLeft, Briefcase, User, 
  Video, Image as ImageIcon, FileText, Phone, Envelope
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import type { Job, User as UserType, Bid } from '@/lib/types';
import { getCategoryById } from '@/types/service-categories';
import type { ServiceSelection } from '@/types/service-categories';

interface JobDetailsScreenProps {
  job: Job;
  user: UserType;
  onClose: () => void;
  onBidClick?: () => void;
  onJobUpdated?: () => void;
}

export function JobDetailsScreen({ job, user, onClose, onBidClick, onJobUpdated }: JobDetailsScreenProps) {
  const [activeTab, setActiveTab] = useState('details');
  const isContractor = user.role === 'contractor' || user.role === 'subcontractor';
  const isHomeowner = user.role === 'homeowner';
  const hasMyBid = job.bids.some(b => b.contractorId === user.id);
  const myBid = job.bids.find(b => b.contractorId === user.id);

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

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'urgent': return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      default: return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
    }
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
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <PushableButton size="sm" onClick={onClose} color="#6b7280">
                <ArrowLeft className="w-5 h-5" />
              </PushableButton>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--card-foreground)' }}>
                  {job.title}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {job.address.city}, {job.address.state} {job.address.zip}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getUrgencyColor(job.urgency)}>
                {job.urgency === 'emergency' && '🚨 '}
                {job.urgency}
              </Badge>
              <Badge variant="outline">
                {job.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-3 mb-6" style={{ backgroundColor: 'var(--card)' }}>
            <TabsTrigger value="details">
              <Package className="w-4 h-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="bids">
              <Briefcase className="w-4 h-4 mr-2" />
              Bids ({job.bids.length})
            </TabsTrigger>
            <TabsTrigger value="messages">
              <ChatCircle className="w-4 h-4 mr-2" />
              Messages ({job.messages.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <div className="p-6">
                    <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                      Job Description
                    </h2>
                    <p className="text-muted-foreground whitespace-pre-wrap">{job.description}</p>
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

                {/* AI Scope */}
                {job.scope && (
                  <Card style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-6">
                      <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                        AI-Generated Scope
                      </h2>
                      <p className="text-muted-foreground mb-4">{job.scope.summary}</p>
                      
                      {job.scope.materials.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-semibold mb-2">Materials Needed:</p>
                          <div className="space-y-1">
                            {job.scope.materials.map((m, i) => (
                              <div key={i} className="text-sm text-muted-foreground">
                                • {m.name} - {m.quantity} {m.unit} (${m.estimatedCost})
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {job.scope.laborHours && job.scope.laborHours > 0 && (
                        <div>
                          <p className="text-sm font-semibold mb-2">Labor Required:</p>
                          <div className="text-sm text-muted-foreground">
                            • Estimated {job.scope.laborHours} hours
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* Media */}
                {(job.videoUrl || job.thumbnailUrl) && (
                  <Card style={{ backgroundColor: 'var(--card)' }}>
                    <div className="p-6">
                      <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--card-foreground)' }}>
                        Media
                      </h2>
                      <div className="space-y-4">
                        {job.videoUrl && (
                          <div>
                            <Video className="w-5 h-5 mb-2 text-muted-foreground" />
                            <video 
                              src={job.videoUrl} 
                              controls 
                              className="w-full rounded-lg"
                              style={{ maxHeight: '400px' }}
                            />
                          </div>
                        )}
                        {job.thumbnailUrl && (
                          <div>
                            <ImageIcon className="w-5 h-5 mb-2 text-muted-foreground" />
                            <img 
                              src={job.thumbnailUrl} 
                              alt="Job thumbnail" 
                              className="w-full rounded-lg"
                              style={{ maxHeight: '400px', objectFit: 'cover' }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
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
                            ${(job.estimatedCost?.min || 0).toLocaleString()} - ${(job.estimatedCost?.max || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Estimated Time</p>
                          <p className="font-semibold">{job.laborHours || 0} hours</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Posted</p>
                          <p className="font-semibold">
                            {new Date(job.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {job.scheduledStart && (
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Scheduled Start</p>
                            <p className="font-semibold">
                              {new Date(job.scheduledStart).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Action Buttons */}
                {isContractor && !hasMyBid && job.status === 'posted' && (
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
            {job.bids.length === 0 ? (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <div className="p-12 text-center">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Bids Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first contractor to submit a bid for this job
                  </p>
                  {isContractor && !hasMyBid && job.status === 'posted' && (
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
                {job.bids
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
                              <p className="text-sm text-muted-foreground">
                                {new Date(bid.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">
                              ${bid.amount.toLocaleString()}
                            </p>
                            <Badge variant={bid.status === 'accepted' ? 'default' : 'secondary'}>
                              {bid.status}
                            </Badge>
                          </div>
                        </div>
                        {bid.message && (
                          <p className="text-sm text-muted-foreground mt-2">{bid.message}</p>
                        )}
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="messages" className="space-y-4">
            {job.messages.length === 0 ? (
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
                {job.messages.map((message) => (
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

