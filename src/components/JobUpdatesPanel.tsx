import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  MapPin,
  Clock,
  CurrencyDollar,
  FileText,
  CheckCircle,
  X,
  Upload,
  ArrowRight,
  Calendar,
  ChartLine,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import type { Job, User, JobUpdate, DrawPaymentRequest, DailyProgressReport } from '@/lib/types';
import { dataStore } from '@/lib/store';

interface JobUpdatesPanelProps {
  job: Job;
  user: User;
  onUpdate?: () => void;
}

export function JobUpdatesPanel({ job, user, onUpdate }: JobUpdatesPanelProps) {
  const [updates, setUpdates] = useState<JobUpdate[]>(job.updates || []);
  const [activeTab, setActiveTab] = useState<'timeline' | 'photos' | 'progress' | 'payment'>('timeline');
  const [submitting, setSubmitting] = useState(false);
  
  // Photo upload state
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  
  // Progress report state
  const [progressReport, setProgressReport] = useState({
    hoursWorked: '',
    progressPercentage: job.currentProgressPercentage?.toString() || '0',
    workCompleted: '',
    challenges: '',
    nextSteps: '',
  });
  
  // Draw payment state
  const [drawRequest, setDrawRequest] = useState({
    amount: '',
    description: '',
  });

  const isContractor = user.role === 'contractor' && job.contractorId === user.id;
  const isHomeowner = user.role === 'homeowner' && job.homeownerId === user.id;

  // Handle photo selection
  const handlePhotoSelect = (files: FileList | null) => {
    if (!files) return;
    
    const newFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    const newPreviews: string[] = [];
    
    newFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          newPreviews.push(e.target.result as string);
          if (newPreviews.length === newFiles.length) {
            setPhotoFiles(prev => [...prev, ...newFiles]);
            setPhotoPreviews(prev => [...prev, ...newPreviews]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotoFiles(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Mark contractor arrival
  const handleArrival = async () => {
    if (!isContractor) return;
    
    setSubmitting(true);
    try {
      const update: JobUpdate = {
        id: `update-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        updateType: 'arrival',
        title: 'Contractor Arrived',
        description: `${user.name} arrived at the job site`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await dataStore.addJobUpdate(job.id, update);
      setUpdates(prev => [update, ...prev]);
      toast.success('Arrival marked successfully!');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to mark arrival');
    } finally {
      setSubmitting(false);
    }
  };

  // Mark contractor departure
  const handleDeparture = async () => {
    if (!isContractor) return;
    
    setSubmitting(true);
    try {
      const update: JobUpdate = {
        id: `update-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        updateType: 'departure',
        title: 'Contractor Left for the Day',
        description: `${user.name} left the job site for the day`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await dataStore.addJobUpdate(job.id, update);
      setUpdates(prev => [update, ...prev]);
      toast.success('Departure marked successfully!');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to mark departure');
    } finally {
      setSubmitting(false);
    }
  };

  // Upload photos
  const handleUploadPhotos = async () => {
    if (!isContractor || photoFiles.length === 0) return;
    
    setSubmitting(true);
    try {
      // In production, upload to storage and get URLs
      const photoUrls = photoPreviews; // Placeholder - would be actual URLs after upload
      
      const update: JobUpdate = {
        id: `update-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        updateType: 'photo_upload',
        title: 'Photos Uploaded',
        description: `${photoFiles.length} photo(s) uploaded`,
        photos: photoUrls,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await dataStore.addJobUpdate(job.id, update);
      setUpdates(prev => [update, ...prev]);
      setPhotoFiles([]);
      setPhotoPreviews([]);
      toast.success('Photos uploaded successfully!');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to upload photos');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit progress report
  const handleSubmitProgressReport = async () => {
    if (!isContractor || !progressReport.workCompleted) return;
    
    setSubmitting(true);
    try {
      const report: DailyProgressReport = {
        id: `report-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        reportDate: new Date(),
        hoursWorked: parseFloat(progressReport.hoursWorked) || 0,
        progressPercentage: parseInt(progressReport.progressPercentage) || 0,
        workCompleted: progressReport.workCompleted,
        challengesEncountered: progressReport.challenges || undefined,
        nextSteps: progressReport.nextSteps || undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const update: JobUpdate = {
        id: `update-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        updateType: 'progress_report',
        title: 'End of Day Progress Report',
        description: progressReport.workCompleted,
        metadata: {
          progressPercentage: report.progressPercentage,
          hoursWorked: report.hoursWorked,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await dataStore.addDailyProgressReport(job.id, report);
      await dataStore.addJobUpdate(job.id, update);
      setUpdates(prev => [update, ...prev]);
      
      setProgressReport({
        hoursWorked: '',
        progressPercentage: (report.progressPercentage ?? 0).toString(),
        workCompleted: '',
        challenges: '',
        nextSteps: '',
      });
      
      toast.success('Progress report submitted!');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to submit progress report');
    } finally {
      setSubmitting(false);
    }
  };

  // Request draw payment
  const handleRequestDrawPayment = async () => {
    if (!isContractor || !drawRequest.amount || !drawRequest.description) return;
    
    setSubmitting(true);
    try {
      const request: DrawPaymentRequest = {
        id: `draw-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        homeownerId: job.homeownerId,
        amount: parseFloat(drawRequest.amount),
        description: drawRequest.description,
        photos: photoPreviews,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const update: JobUpdate = {
        id: `update-${Date.now()}`,
        jobId: job.id,
        contractorId: user.id,
        updateType: 'draw_payment_request',
        title: 'Draw Payment Request',
        description: drawRequest.description,
        metadata: {
          drawAmount: request.amount,
        },
        photos: photoPreviews,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await dataStore.addDrawPaymentRequest(job.id, request);
      await dataStore.addJobUpdate(job.id, update);
      setUpdates(prev => [update, ...prev]);
      
      setDrawRequest({ amount: '', description: '' });
      setPhotoFiles([]);
      setPhotoPreviews([]);
      
      toast.success('Draw payment request submitted!');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to request draw payment');
    } finally {
      setSubmitting(false);
    }
  };

  const getUpdateIcon = (type: string) => {
    switch (type) {
      case 'arrival': return <MapPin className="w-5 h-5" />;
      case 'departure': return <ArrowRight className="w-5 h-5" />;
      case 'photo_upload': return <Camera className="w-5 h-5" />;
      case 'progress_report': return <FileText className="w-5 h-5" />;
      case 'draw_payment_request': return <CurrencyDollar className="w-5 h-5" />;
      default: return <CheckCircle className="w-5 h-5" />;
    }
  };

  const getUpdateColor = (type: string) => {
    switch (type) {
      case 'arrival': return 'text-green-600 bg-green-50';
      case 'departure': return 'text-blue-600 bg-blue-50';
      case 'photo_upload': return 'text-purple-600 bg-purple-50';
      case 'progress_report': return 'text-orange-600 bg-orange-50';
      case 'draw_payment_request': return 'text-amber-600 bg-amber-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions for Contractors */}
      {isContractor && (
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={handleArrival}
            disabled={submitting}
            variant="outline"
            className="h-auto py-4"
          >
            <MapPin className="w-5 h-5 mr-2" />
            <div className="text-left">
              <div className="font-semibold">Mark Arrival</div>
              <div className="text-xs text-muted-foreground">Let homeowner know you're here</div>
            </div>
          </Button>
          <Button
            onClick={handleDeparture}
            disabled={submitting}
            variant="outline"
            className="h-auto py-4"
          >
            <ArrowRight className="w-5 h-5 mr-2" />
            <div className="text-left">
              <div className="font-semibold">Mark Departure</div>
              <div className="text-xs text-muted-foreground">Leaving for the day</div>
            </div>
          </Button>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
          {isContractor && <TabsTrigger value="progress">Progress</TabsTrigger>}
          {isContractor && <TabsTrigger value="payment">Draw Payment</TabsTrigger>}
        </TabsList>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-4">
          <ScrollArea className="h-[500px]">
            {updates.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No updates yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {updates.map((update, index) => (
                  <motion.div
                    key={update.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg ${getUpdateColor(update.updateType)}`}>
                            {getUpdateIcon(update.updateType)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{update.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {new Date(update.createdAt).toLocaleDateString()}
                              </Badge>
                            </div>
                            {update.description && (
                              <p className="text-sm text-muted-foreground mb-2">
                                {update.description}
                              </p>
                            )}
                            {update.photos && update.photos.length > 0 && (
                              <div className="grid grid-cols-3 gap-2 mt-2">
                                {update.photos.slice(0, 3).map((photo, i) => (
                                  <img
                                    key={i}
                                    src={photo}
                                    alt={`Update ${i + 1}`}
                                    className="w-full h-20 object-cover rounded-lg"
                                  />
                                ))}
                              </div>
                            )}
                            {update.metadata?.drawAmount && (
                              <div className="mt-2">
                                <Badge variant="secondary">
                                  ${update.metadata.drawAmount.toLocaleString()}
                                </Badge>
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground mt-2">
                              {new Date(update.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        {/* Photos Tab */}
        <TabsContent value="photos" className="space-y-4">
          {isContractor && (
            <Card>
              <CardHeader>
                <CardTitle>Upload Job Photos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className="border-2 border-dashed rounded-lg p-8 text-center"
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePhotoSelect(e.dataTransfer.files);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <Camera className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Drag and drop photos here, or click to browse
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handlePhotoSelect(e.target.files)}
                    className="hidden"
                    id="photo-upload"
                  />
                  <label htmlFor="photo-upload">
                    <Button variant="outline" asChild>
                      <span>Choose Photos</span>
                    </Button>
                  </label>
                </div>
                
                {photoPreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {photoPreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100"
                          onClick={() => removePhoto(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                
                {photoFiles.length > 0 && (
                  <Button
                    onClick={handleUploadPhotos}
                    disabled={submitting}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload {photoFiles.length} Photo(s)
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Display existing photos */}
          <div className="grid grid-cols-3 gap-3">
            {updates
              .filter(u => u.photos && u.photos.length > 0)
              .flatMap(u => u.photos!)
              .map((photo, i) => (
                <img
                  key={i}
                  src={photo}
                  alt={`Job photo ${i + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
              ))}
          </div>
        </TabsContent>

        {/* Progress Report Tab */}
        {isContractor && (
          <TabsContent value="progress" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>End of Day Progress Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="hours">Hours Worked</Label>
                    <Input
                      id="hours"
                      type="number"
                      value={progressReport.hoursWorked}
                      onChange={(e) =>
                        setProgressReport({ ...progressReport, hoursWorked: e.target.value })
                      }
                      placeholder="8"
                    />
                  </div>
                  <div>
                    <Label htmlFor="progress">Progress %</Label>
                    <Input
                      id="progress"
                      type="number"
                      min="0"
                      max="100"
                      value={progressReport.progressPercentage}
                      onChange={(e) =>
                        setProgressReport({
                          ...progressReport,
                          progressPercentage: e.target.value,
                        })
                      }
                      placeholder="50"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="work-completed">Work Completed Today *</Label>
                  <Textarea
                    id="work-completed"
                    value={progressReport.workCompleted}
                    onChange={(e) =>
                      setProgressReport({ ...progressReport, workCompleted: e.target.value })
                    }
                    placeholder="Describe what was accomplished today..."
                    rows={4}
                  />
                </div>
                
                <div>
                  <Label htmlFor="challenges">Challenges Encountered (Optional)</Label>
                  <Textarea
                    id="challenges"
                    value={progressReport.challenges}
                    onChange={(e) =>
                      setProgressReport({ ...progressReport, challenges: e.target.value })
                    }
                    placeholder="Any issues or challenges..."
                    rows={2}
                  />
                </div>
                
                <div>
                  <Label htmlFor="next-steps">Next Steps (Optional)</Label>
                  <Textarea
                    id="next-steps"
                    value={progressReport.nextSteps}
                    onChange={(e) =>
                      setProgressReport({ ...progressReport, nextSteps: e.target.value })
                    }
                    placeholder="What's planned for next..."
                    rows={2}
                  />
                </div>
                
                <Button
                  onClick={handleSubmitProgressReport}
                  disabled={submitting || !progressReport.workCompleted}
                  className="w-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Submit Progress Report
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Draw Payment Tab */}
        {isContractor && (
          <TabsContent value="payment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Request Draw Payment</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Request a partial payment based on work completed
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="draw-amount">Amount ($) *</Label>
                  <Input
                    id="draw-amount"
                    type="number"
                    value={drawRequest.amount}
                    onChange={(e) =>
                      setDrawRequest({ ...drawRequest, amount: e.target.value })
                    }
                    placeholder="1000"
                  />
                </div>
                
                <div>
                  <Label htmlFor="draw-description">Description *</Label>
                  <Textarea
                    id="draw-description"
                    value={drawRequest.description}
                    onChange={(e) =>
                      setDrawRequest({ ...drawRequest, description: e.target.value })
                    }
                    placeholder="Describe the work completed for this draw payment..."
                    rows={4}
                  />
                </div>
                
                <div>
                  <Label>Supporting Photos (Optional)</Label>
                  <div
                    className="border-2 border-dashed rounded-lg p-4 text-center"
                    onDrop={(e) => {
                      e.preventDefault();
                      handlePhotoSelect(e.dataTransfer.files);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <Camera className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handlePhotoSelect(e.target.files)}
                      className="hidden"
                      id="draw-photo-upload"
                    />
                    <label htmlFor="draw-photo-upload">
                      <Button variant="outline" size="sm" asChild>
                        <span>Add Photos</span>
                      </Button>
                    </label>
                  </div>
                  
                  {photoPreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {photoPreviews.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-20 object-cover rounded-lg"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <Button
                  onClick={handleRequestDrawPayment}
                  disabled={submitting || !drawRequest.amount || !drawRequest.description}
                  className="w-full"
                >
                  <CurrencyDollar className="w-4 h-4 mr-2" />
                  Request Draw Payment
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

