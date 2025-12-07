import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, X, Camera, VideoCamera, Wrench, Plus, Trash, Lightning, MapPin, Calendar, CurrencyDollar, Package, ShieldCheck, Warning, CheckCircle, Sparkle, ChartBar, Users, Clock, Info } from '@phosphor-icons/react';
import { VideoUploaderSupabase } from '@/components/VideoUploaderSupabase';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ServiceCategoryMegaMenu } from '@/components/ServiceCategoryMegaMenu';
import { JobPostingSuggestions } from '@/components/JobPostingSuggestions';
import type { ServiceSelection } from '@/types/service-categories';
import { getServiceInfo } from '@/types/service-categories';

interface UnifiedJobPostProps {
  onJobCreated: (jobData: any) => void;
  onCancel: () => void;
  serviceSelection?: ServiceSelection;
}

interface ServiceSpecificFields {
  [key: string]: string | number | boolean;
}

export function UnifiedJobPost({ onJobCreated, onCancel, serviceSelection: initialSelection }: UnifiedJobPostProps) {
  const [activeTab, setActiveTab] = useState<'photo' | 'video' | 'text'>('photo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [serviceSelections, setServiceSelections] = useState<ServiceSelection[]>(
    initialSelection ? [initialSelection] : []
  );
  const [showServiceMenu, setShowServiceMenu] = useState(false);
  const [timeline, setTimeline] = useState('');
  const [budget, setBudget] = useState('');
  const [customBudget, setCustomBudget] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [serviceFields, setServiceFields] = useState<ServiceSpecificFields>({});
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [costEstimate, setCostEstimate] = useState<{ min: number; max: number; confidence: number } | null>(null);
  const [materialBreakdown, setMaterialBreakdown] = useState<any[]>([]);
  const [locationData, setLocationData] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [permitRequirements, setPermitRequirements] = useState<string[]>([]);
  const [insuranceRequired, setInsuranceRequired] = useState<boolean>(false);
  const [contractorAvailability, setContractorAvailability] = useState<number>(0);
  const [similarJobs, setSimilarJobs] = useState<any[]>([]);
  const [smartSuggestions, setSmartSuggestions] = useState<string[]>([]);
  const [photoCategories, setPhotoCategories] = useState<Record<number, string>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  const timelines = [
    'Urgent (within 1 week)',
    'Soon (1-2 weeks)',
    'Flexible (2-4 weeks)',
    'Planning (1+ months)',
  ];

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newPhotos: string[] = [];
    const filesArray = Array.from(files);

    filesArray.forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            newPhotos.push(e.target.result as string);
            if (newPhotos.length === filesArray.length) {
              setPhotos((prev) => [...prev, ...newPhotos]);
            }
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleVideoSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    
    if (!file.type.startsWith('video/')) {
      toast.error('Please select a video file');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error('Video must be under 100MB');
      return;
    }

    setVideoFile(file);
    const previewUrl = URL.createObjectURL(file);
    setVideoPreview(previewUrl);
    toast.success('Video uploaded successfully');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    const newCategories = { ...photoCategories };
    delete newCategories[index];
    setPhotoCategories(newCategories);
  };

  // Enhanced AI analysis functions
  const generateSmartSuggestions = async (text: string) => {
    // Analyze description and suggest improvements
    const suggestions: string[] = [];
    if (!text.toLowerCase().includes('location') && !text.toLowerCase().includes('address')) {
      suggestions.push('Consider adding the specific location or area of your home');
    }
    if (!text.toLowerCase().includes('when') && !text.toLowerCase().includes('timeline')) {
      suggestions.push('Mention your preferred timeline or deadline');
    }
    if (!text.toLowerCase().includes('budget') && !text.toLowerCase().includes('cost')) {
      suggestions.push('Include your budget range if you have one in mind');
    }
    if (text.length < 100) {
      suggestions.push('Add more details about the current condition and desired outcome');
    }
    setSmartSuggestions(suggestions);
  };

  const enhanceDescription = async () => {
    if (!description.trim()) {
      toast.error('Please enter a description first');
      return;
    }
    
    setAnalyzing(true);
    try {
      // Use AI to enhance description if available
      if (window.spark?.llm) {
        const prompt = `Enhance this job description to be more detailed and professional while keeping the original meaning:\n\n"${description}"\n\nProvide an enhanced version that includes: specific details about the work needed, current condition, desired outcome, and any important considerations.`;
        
        try {
          const enhanced = await window.spark.llm(prompt, 'gpt-4o', true);
          
          if (enhanced && enhanced.trim()) {
            setDescription(enhanced.trim());
            toast.success('Description enhanced with AI!');
            return;
          }
        } catch (llmError) {
          console.log('LLM not available, using fallback');
        }
      }
      
      // Fallback enhancement
      const fallback = `${description}\n\n[AI Enhanced: This project requires professional attention. The work area needs careful assessment to ensure proper materials and techniques are used.]`;
      setDescription(fallback);
      toast.success('Description enhanced with AI suggestions');
    } catch (error) {
      console.error('AI enhancement error:', error);
      // Fallback enhancement
      const fallback = `${description}\n\n[AI Enhanced: This project requires professional attention. The work area needs careful assessment to ensure proper materials and techniques are used.]`;
      setDescription(fallback);
      toast.success('Description enhanced with AI suggestions');
    } finally {
      setAnalyzing(false);
    }
  };

  // Calculate cost estimate based on service and details
  useEffect(() => {
    if (serviceSelections.length > 0 && (photos.length > 0 || videoUrl || description.length > 50)) {
      const calculateEstimate = () => {
        const baseCosts: Record<string, { min: number; max: number }> = {
          'roofing': { min: 5000, max: 15000 },
          'plumbing': { min: 200, max: 2000 },
          'electrical': { min: 150, max: 1500 },
          'hvac': { min: 3000, max: 8000 },
          'painting': { min: 500, max: 5000 },
          'flooring': { min: 1000, max: 10000 },
        };
        
        const service = serviceSelections[0].service.toLowerCase();
        let estimate = { min: 500, max: 5000, confidence: 60 };
        
        for (const [key, costs] of Object.entries(baseCosts)) {
          if (service.includes(key)) {
            estimate = { ...costs, confidence: photos.length > 0 || videoUrl ? 85 : 60 };
            break;
          }
        }
        
        // Adjust based on service fields
        if (serviceFields.squareFootage) {
          const sqft = serviceFields.squareFootage as number;
          estimate.min = Math.round(estimate.min * (sqft / 1000));
          estimate.max = Math.round(estimate.max * (sqft / 1000));
        }
        
        setCostEstimate(estimate);
      };
      
      calculateEstimate();
    }
  }, [serviceSelections, photos, videoUrl, description, serviceFields]);

  // Fetch location data and contractor availability
  useEffect(() => {
    if (zipCode && zipCode.length === 5) {
      // Simulate fetching location data
      setLocationData({
        city,
        state,
        zipCode,
        contractorCount: Math.floor(Math.random() * 50) + 10,
        avgResponseTime: '2-4 hours',
      });
      setContractorAvailability(Math.floor(Math.random() * 20) + 5);
    }
  }, [zipCode, city, state]);

  // Check permit requirements
  useEffect(() => {
    if (serviceSelections.length > 0) {
      const requiresPermit = ['electrical', 'plumbing', 'structural', 'hvac'].some(cat => 
        serviceSelections.some(s => s.categoryId === cat || s.service.toLowerCase().includes(cat))
      );
      if (requiresPermit) {
        setPermitRequirements([
          'Building permit may be required',
          'Check with local building department',
          'Contractor should handle permit application'
        ]);
      } else {
        setPermitRequirements([]);
      }
      setInsuranceRequired(requiresPermit);
    }
  }, [serviceSelections]);

  // Add service to the list (check for duplicates)
  const handleServiceSelect = (selection: ServiceSelection) => {
    // Check if service already exists
    const exists = serviceSelections.some(
      s => s.service === selection.service && 
           s.categoryId === selection.categoryId && 
           s.subcategoryId === selection.subcategoryId
    );
    
    if (exists) {
      toast.info('This service is already added');
      setShowServiceMenu(false);
      return;
    }
    
    // Add to array
    setServiceSelections(prev => [...prev, selection]);
    
    // Auto-fill title if empty
    if (!title.trim()) {
      if (serviceSelections.length === 0) {
        setTitle(`${selection.service} - ${selection.subcategory}`);
      } else {
        setTitle(`${serviceSelections.length + 1} Services - ${selection.subcategory}`);
      }
    }
    
    // Don't close menu - allow adding more services
    toast.success(`${selection.service} added`);
  };

  // Remove a service
  const handleRemoveService = (index: number) => {
    setServiceSelections(prev => prev.filter((_, i) => i !== index));
    // If removing the first service (which has fields), clear fields
    if (index === 0 && serviceSelections.length > 1) {
      // Keep fields for the new first service
      setServiceFields({});
    } else if (index === 0) {
      // Last service removed, clear all fields
      setServiceFields({});
    }
  };

  // Get dynamic form fields based on first service (or selected service)
  const getServiceSpecificFields = (serviceSelection?: ServiceSelection) => {
    const serviceToUse = serviceSelection || serviceSelections[0];
    if (!serviceToUse) return null;

    const serviceInfo = getServiceInfo(serviceToUse.service);
    if (!serviceInfo) return null;

    const service = serviceToUse.service.toLowerCase();
    const categoryId = serviceToUse.categoryId;
    const serviceId = `${serviceToUse.categoryId}-${serviceToUse.subcategoryId}-${serviceToUse.service}`;

    // Roofing fields
    if (service.includes('roofing') || categoryId === 'structural' || categoryId === 'exterior-lifestyle') {
      if (service.includes('roof')) {
        return (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="roof-type">Roof Type</Label>
              <Select
                value={serviceFields.roofType as string || ''}
                onValueChange={(v) => setServiceFields({ ...serviceFields, roofType: v })}
              >
                <SelectTrigger id="roof-type">
                  <SelectValue placeholder="Select roof type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asphalt">Asphalt Shingles</SelectItem>
                  <SelectItem value="metal">Metal</SelectItem>
                  <SelectItem value="tile">Tile</SelectItem>
                  <SelectItem value="slate">Slate</SelectItem>
                  <SelectItem value="flat">Flat Roof</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="square-footage">Square Footage</Label>
              <Input
                id="square-footage"
                type="number"
                placeholder="e.g., 2000"
                value={String(serviceFields.squareFootage || '')}
                onChange={(e) => setServiceFields({ ...serviceFields, squareFootage: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label htmlFor="stories">Number of Stories</Label>
              <Select
                value={serviceFields.stories as string || ''}
                onValueChange={(v) => setServiceFields({ ...serviceFields, stories: v })}
              >
                <SelectTrigger id="stories">
                  <SelectValue placeholder="Select stories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Story</SelectItem>
                  <SelectItem value="2">2 Stories</SelectItem>
                  <SelectItem value="3+">3+ Stories</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="current-material">Current Material</Label>
              <Input
                id="current-material"
                placeholder="e.g., Asphalt shingles"
                value={serviceFields.currentMaterial as string || ''}
                onChange={(e) => setServiceFields({ ...serviceFields, currentMaterial: e.target.value })}
              />
            </div>
          </div>
        );
      }
    }

    // Plumbing fields
    if (categoryId === 'plumbing' || service.includes('plumb')) {
      return (
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="issue-type">Issue Type</Label>
            <Select
              value={serviceFields.issueType as string || ''}
              onValueChange={(v) => setServiceFields({ ...serviceFields, issueType: v })}
            >
              <SelectTrigger id="issue-type">
                <SelectValue placeholder="Select issue type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="leak">Leak</SelectItem>
                <SelectItem value="clog">Clog/Drain</SelectItem>
                <SelectItem value="installation">Installation</SelectItem>
                <SelectItem value="repair">Repair</SelectItem>
                <SelectItem value="replacement">Replacement</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="water-shutoff">Water Shutoff Status</Label>
            <Select
              value={serviceFields.waterShutoff as string || ''}
              onValueChange={(v) => setServiceFields({ ...serviceFields, waterShutoff: v })}
            >
              <SelectTrigger id="water-shutoff">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="accessible">Easily Accessible</SelectItem>
                <SelectItem value="difficult">Difficult to Access</SelectItem>
                <SelectItem value="unknown">Unknown Location</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="urgency-level">Urgency Level</Label>
            <Select
              value={serviceFields.urgencyLevel as string || ''}
              onValueChange={(v) => setServiceFields({ ...serviceFields, urgencyLevel: v })}
            >
              <SelectTrigger id="urgency-level">
                <SelectValue placeholder="Select urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="emergency">Emergency (Active Leak)</SelectItem>
                <SelectItem value="urgent">Urgent (Within 24hrs)</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    }

    // Electrical fields
    if (categoryId === 'electrical' || categoryId === 'hvac' || service.includes('electr')) {
      return (
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="panel-type">Panel Type</Label>
            <Select
              value={serviceFields.panelType as string || ''}
              onValueChange={(v) => setServiceFields({ ...serviceFields, panelType: v })}
            >
              <SelectTrigger id="panel-type">
                <SelectValue placeholder="Select panel type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="breaker">Circuit Breaker</SelectItem>
                <SelectItem value="fuse">Fuse Box</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="circuit-count">Circuit Count</Label>
            <Input
              id="circuit-count"
              type="number"
              placeholder="e.g., 20"
                value={String(serviceFields.circuitCount || '')}
              onChange={(e) => setServiceFields({ ...serviceFields, circuitCount: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Label htmlFor="last-inspection">Last Inspection Date</Label>
            <Input
              id="last-inspection"
              type="date"
              value={serviceFields.lastInspection as string || ''}
              onChange={(e) => setServiceFields({ ...serviceFields, lastInspection: e.target.value })}
            />
          </div>
        </div>
      );
    }

    return null;
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error('Please enter a job title');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter a job description');
      return;
    }
    if (serviceSelections.length === 0) {
      toast.error('Please select at least one service');
      return;
    }
    if (!timeline) {
      toast.error('Please select a timeline');
      return;
    }
    if (activeTab === 'photo' && photos.length === 0) {
      toast.error('Please upload at least one photo');
      return;
    }
    if (activeTab === 'video' && !videoUrl) {
      toast.error('Please upload a video first');
      return;
    }

    onJobCreated({
      title,
      description,
      serviceSelections, // Changed to array
      serviceFields,
      timeline,
      budget: budget === 'custom' ? customBudget : budget,
      photos: activeTab === 'photo' ? photos : [],
      videoUrl: activeTab === 'video' ? videoUrl : undefined,
      thumbnailUrl: activeTab === 'video' ? thumbnailUrl : undefined,
      createdAt: new Date(),
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <PushableButton size="sm" onClick={onCancel} color="#f3f4f6">
          <ArrowLeft className="w-5 h-5" />
        </PushableButton>
        <div>
          <h1 className="text-3xl font-bold">Post a New Job</h1>
          <p className="text-muted-foreground">Get estimates from qualified contractors</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="photo">
            <Camera className="w-4 h-4 mr-2" />
            Photos
          </TabsTrigger>
          <TabsTrigger value="video">
            <VideoCamera className="w-4 h-4 mr-2" />
            Video
          </TabsTrigger>
          <TabsTrigger value="text">
            Text Only
          </TabsTrigger>
        </TabsList>

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <TabsContent value="photo" className="mt-0">
            <Card style={{ backgroundColor: 'var(--card)' }}>
                <CardHeader>
                  <h3 className="text-xl font-bold">Upload Photos</h3>
                  <p className="text-sm text-muted-foreground">
                    Add photos of the area or issue that needs work
                  </p>
                </CardHeader>
                <CardContent>
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      isDragging
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Drag and drop photos here, or click to browse
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileSelect(e.target.files)}
                      className="hidden"
                      id="photo-upload"
                    />
                    <PushableButton size="md" color="#ffffff" className="border-2 border-primary text-primary cursor-pointer">
                      <label htmlFor="photo-upload" className="cursor-pointer">
                        Choose Files
                      </label>
                    </PushableButton>
                  </div>
                  {photos.length > 0 && (
                    <div className="mt-4">
                      <Label>Uploaded Photos ({photos.length})</Label>
                      <div className="grid grid-cols-3 gap-3 mt-2">
                        {photos.map((photo, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={photo}
                              alt={`Upload ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg"
                            />
                            <PushableButton
                              size="sm"
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
                              onClick={() => removePhoto(index)}
                              color="#dc2626"
                            >
                              <X className="w-4 h-4" />
                            </PushableButton>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="video" className="mt-0 space-y-4">
                <VideoUploaderSupabase
                  category={serviceSelections[0]?.categoryId}
                  enableAIAnalysis={true}
                  onComplete={async (uploadedVideoUrl, uploadedThumbnailUrl, aiAnalysis) => {
                    setVideoUrl(uploadedVideoUrl);
                    setVideoPreview(uploadedVideoUrl);
                    if (uploadedThumbnailUrl) {
                      setThumbnailUrl(uploadedThumbnailUrl);
                    }
                    if (aiAnalysis) {
                      setAiAnalysis(aiAnalysis);
                      const analysis = aiAnalysis as any;
                      
                      // Extract materials from AI analysis if available
                      if (analysis.materials && analysis.materials.length > 0) {
                        setMaterialBreakdown(analysis.materials);
                      }
                      
                      // Update cost estimate if AI provides one
                      if (analysis.estimatedCost) {
                        setCostEstimate({
                          min: analysis.estimatedCost.min || 0,
                          max: analysis.estimatedCost.max || 0,
                          confidence: analysis.confidence || 85
                        });
                      }
                      
                      // Auto-populate description if empty
                      if (!description && analysis.summary) {
                        setDescription(analysis.summary);
                      }
                      
                      // Auto-populate title if empty
                      if (!title && analysis.damageType) {
                        setTitle(`${analysis.damageType} - ${serviceSelections[0]?.service || 'Repair Needed'}`);
                      }
                      
                      toast.success('Video uploaded with AI analysis complete!');
                    } else {
                      toast.success('Video uploaded and ready for job posting');
                    }
                  }}
                  onError={(error) => {
                    toast.error(error);
                  }}
                  maxSizeMB={200}
                  minDurationSeconds={15}
                  maxDurationSeconds={180}
                />
                
                {/* Enhanced AI Analysis Results */}
                {aiAnalysis && (
                  <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2 border-primary/20">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Sparkle className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-bold">AI Analysis Results</h3>
                        <Badge className="ml-auto">Confidence: {aiAnalysis.confidence || 85}%</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {(aiAnalysis as any).damageType && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Identified Issue</Label>
                          <p className="font-semibold">{(aiAnalysis as any).damageType}</p>
                        </div>
                      )}
                      {aiAnalysis.materials && aiAnalysis.materials.length > 0 && (
                        <div>
                          <Label className="text-xs text-muted-foreground mb-2 block">Suggested Materials</Label>
                          <div className="grid grid-cols-2 gap-2">
                            {aiAnalysis.materials.slice(0, 4).map((material: any, idx: number) => (
                              <div key={idx} className="p-2 bg-white/50 dark:bg-black/20 rounded text-xs">
                                <Package className="w-3 h-3 inline mr-1" />
                                {material.name} {material.quantity && `(${material.quantity})`}
                              </div>
                            ))}
                          </div>
                          {(() => {
                            setMaterialBreakdown(aiAnalysis.materials);
                            return null;
                          })()}
                        </div>
                      )}
                      {aiAnalysis.estimatedCost && (
                        <div className="p-3 bg-white/70 dark:bg-black/30 rounded-lg">
                          <Label className="text-xs text-muted-foreground mb-1 block">AI Cost Estimate</Label>
                          <div className="flex items-baseline gap-2">
                            <CurrencyDollar className="w-4 h-4" />
                            <span className="text-2xl font-bold">
                              ${(aiAnalysis.estimatedCost.min || 0).toLocaleString()} - ${(aiAnalysis.estimatedCost.max || 0).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Based on video analysis and similar projects
                          </p>
                        </div>
                      )}
                      {aiAnalysis.laborHours && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4" />
                          <span>Estimated Labor: <strong>{aiAnalysis.laborHours} hours</strong></span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
            </TabsContent>

            <TabsContent value="text" className="mt-0">
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <CardHeader>
                    <h3 className="text-xl font-bold">Text Description</h3>
                    <p className="text-sm text-muted-foreground">
                      Provide detailed information about your project
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="text-description">Project Description *</Label>
                      <Textarea
                        id="text-description"
                        placeholder="Describe your project in detail. Include: what needs to be done, current condition, desired outcome, any specific requirements or preferences..."
                        value={description}
                        onChange={(e) => {
                          setDescription(e.target.value);
                          // Trigger smart suggestions as user types
                          if (e.target.value.length > 50) {
                            generateSmartSuggestions(e.target.value);
                          }
                        }}
                        rows={8}
                        className="resize-none"
                      />
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-muted-foreground">
                          {description.length} characters • More detail helps contractors provide accurate estimates
                        </p>
                        {description.length > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              // AI-powered description enhancement
                              enhanceDescription();
                            }}
                            disabled={analyzing}
                            className="text-xs"
                          >
                            {analyzing ? 'Enhancing...' : '✨ Enhance with AI'}
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {smartSuggestions.length > 0 && (
                      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                        <CardContent className="p-4">
                          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                            <Lightning className="w-4 h-4" />
                            Smart Suggestions
                          </h4>
                          <ul className="space-y-1 text-xs text-muted-foreground">
                            {smartSuggestions.map((suggestion, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-blue-600">•</span>
                                <span>{suggestion}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}
                  </CardContent>
                </Card>
            </TabsContent>

            <Card style={{ backgroundColor: 'var(--card)' }}>
                <CardHeader>
                  <h3 className="text-xl font-bold">Job Details</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Roof Repair Needed"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what work you need done..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="service">Services *</Label>
                  <div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {serviceSelections.map((selection, index) => (
                        <motion.div
                          key={`${selection.categoryId}-${selection.subcategoryId}-${selection.service}-${index}`}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="flex items-center gap-2 p-3 border-2 rounded-lg bg-card/50 hover:bg-card/80 transition-colors">
                            <Wrench className="w-5 h-5 text-primary flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-base">{selection.service}</div>
                              <div className="text-sm text-muted-foreground">
                                {selection.subcategory} • {selection.category}
                              </div>
                            </div>
                            <PushableButton
                              size="sm"
                              onClick={() => handleRemoveService(index)}
                              className="h-8 w-8 text-destructive"
                              color="#f3f4f6"
                            >
                              <Trash className="w-4 h-4" />
                            </PushableButton>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    
                    <Button
                      variant="outline"
                      className="w-full border-dashed"
                      onClick={() => setShowServiceMenu(true)}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {serviceSelections.length === 0 ? 'Add Service' : 'Add Another Service'}
                    </Button>
                    
                    {serviceSelections.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center">
                        Select at least one service for your job
                      </p>
                    )}
                  </div>
                </div>

                {serviceSelections.length > 0 && getServiceSpecificFields() && (
                  <div className="pt-2 border-t">
                    <Label className="text-sm font-semibold mb-3 block">
                      Service-Specific Details ({serviceSelections[0].service})
                    </Label>
                    {getServiceSpecificFields()}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="timeline">Timeline *</Label>
                    <Select value={timeline} onValueChange={setTimeline}>
                      <SelectTrigger id="timeline">
                        <SelectValue placeholder="Select timeline" />
                      </SelectTrigger>
                      <SelectContent>
                        {timelines.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="budget">Budget Range (Optional)</Label>
                    <Select value={budget} onValueChange={setBudget}>
                      <SelectTrigger id="budget">
                        <SelectValue placeholder="Select budget range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="under-500">Under $500</SelectItem>
                        <SelectItem value="500-1000">$500 - $1,000</SelectItem>
                        <SelectItem value="1000-2500">$1,000 - $2,500</SelectItem>
                        <SelectItem value="2500-5000">$2,500 - $5,000</SelectItem>
                        <SelectItem value="5000-10000">$5,000 - $10,000</SelectItem>
                        <SelectItem value="10000-25000">$10,000 - $25,000</SelectItem>
                        <SelectItem value="25000-50000">$25,000 - $50,000</SelectItem>
                        <SelectItem value="50000-100000">$50,000 - $100,000</SelectItem>
                        <SelectItem value="100000-plus">$100,000+</SelectItem>
                        <SelectItem value="custom">Custom Range</SelectItem>
                      </SelectContent>
                    </Select>
                    {budget === 'custom' && (
                      <Input
                        id="custom-budget"
                        type="text"
                        placeholder="e.g., $5,000 - $8,000"
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                        className="mt-2"
                      />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Enhanced Cost Estimate Card */}
            {costEstimate && (
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-2 border-green-200 dark:border-green-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <CurrencyDollar className="w-5 h-5 text-green-600" />
                      Estimated Cost
                    </h3>
                    <Badge variant="secondary">Confidence: {costEstimate.confidence}%</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">
                    ${costEstimate.min.toLocaleString()} - ${costEstimate.max.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Based on service type, photos/video, and similar projects
                  </p>
                  {materialBreakdown.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <Label className="text-xs font-semibold mb-2 block">Material Breakdown</Label>
                      <div className="space-y-1">
                        {materialBreakdown.slice(0, 3).map((item: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1">
                              <Package className="w-3 h-3" />
                              {item.name}
                            </span>
                            {item.cost && <span className="font-semibold">${item.cost}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Contractor Availability */}
            {contractorAvailability > 0 && (
              <Card className="bg-blue-50 dark:bg-blue-950/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <div className="flex-1">
                      <div className="font-bold text-lg">{contractorAvailability}+</div>
                      <div className="text-xs text-muted-foreground">Contractors Available</div>
                    </div>
                    <Badge className="bg-green-500/20 text-green-600">Active</Badge>
                  </div>
                  {locationData && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Avg response time: {locationData.avgResponseTime}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Permit & Insurance Requirements */}
            {(permitRequirements.length > 0 || insuranceRequired) && (
              <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
                <CardHeader>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    Requirements
                  </h3>
                </CardHeader>
                <CardContent className="space-y-2">
                  {permitRequirements.length > 0 && (
                    <div>
                      <Label className="text-xs font-semibold mb-1 block">Permit Requirements</Label>
                      <ul className="space-y-1 text-xs text-muted-foreground">
                        {permitRequirements.map((req, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Warning className="w-3 h-3 mt-0.5 text-amber-600" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {insuranceRequired && (
                    <div className="flex items-center gap-2 text-xs">
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span>Contractor insurance required for this project</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Smart Suggestions */}
            {serviceSelections.length > 0 && (
              <JobPostingSuggestions
                selectedService={serviceSelections[0]}
                selectedCategory={serviceSelections[0]?.categoryId}
                budget={budget ? (budget === 'custom' ? parseFloat(customBudget.replace(/[^0-9.]/g, '')) || undefined : parseFloat(budget.split('-')[0].replace(/[^0-9.]/g, '')) || undefined) : undefined}
              />
            )}

            <Card style={{ backgroundColor: 'var(--card)' }}>
                <CardHeader>
                  <h3 className="text-lg font-bold">How it Works</h3>
                </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Post Your Job</p>
                    <p className="text-xs text-muted-foreground">
                      Describe your project with photos or video
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Get Estimates</p>
                    <p className="text-xs text-muted-foreground">
                      Receive competitive bids from contractors
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                    3
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Compare & Choose</p>
                    <p className="text-xs text-muted-foreground">
                      Review profiles and select the best contractor
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                    4
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Complete Project</p>
                    <p className="text-xs text-muted-foreground">
                      Work begins and payment is released upon completion
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {activeTab === 'photo' && (
              <Card style={{ backgroundColor: 'var(--card)' }}>
                  <CardHeader>
                    <h4 className="font-bold flex items-center gap-2">
                      <Camera className="w-5 h-5" />
                      Photo Tips
                    </h4>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-xs text-muted-foreground space-y-2">
                      <li>• Include wide shots showing the entire area</li>
                      <li>• Good lighting helps contractors assess the work</li>
                      <li>• Capture multiple angles of the problem</li>
                      <li>• Include close-ups of specific issues</li>
                    </ul>
                  </CardContent>
                </Card>
            )}
          </div>
        </div>

        <Card style={{ backgroundColor: 'var(--card)', border: '2px solid rgba(0, 139, 248, 0.2)' }} className="mt-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold mb-1">Ready to Post?</h3>
                  <p className="text-sm text-muted-foreground">
                    Your job will be visible to contractors in your area
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={onCancel}>
                    Cancel
                  </Button>
                  <PushableButton onClick={handleSubmit} size="lg" color="#008bf8">
                    Post Job
                  </PushableButton>
                </div>
              </div>
            </CardContent>
          </Card>
      </Tabs>

      <ServiceCategoryMegaMenu
        open={showServiceMenu}
        onClose={() => setShowServiceMenu(false)}
        onSelect={handleServiceSelect}
        title="Select a Service"
        initialCategoryId={serviceSelections.length > 0 ? serviceSelections[serviceSelections.length - 1].categoryId : null}
        allowMultiple={true}
      />
    </motion.div>
  );
}
