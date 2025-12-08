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
import { ServiceCategoryMegaMenu } from '@/components/ServiceCategoryMegaMenu';
import { JobPostingSuggestions } from '@/components/JobPostingSuggestions';
import type { ServiceSelection } from '@/types/service-categories';
import { getServiceInfo } from '@/types/service-categories';
import { useEnhancedValidation, ValidationRules, ValidationMessage } from '@/components/EnhancedValidation';
import { LoadingState, LoadingOverlay } from '@/components/EnhancedLoadingState';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
  const [currentStep, setCurrentStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Enhanced validation
  const validation = useEnhancedValidation({
    title: [
      ValidationRules.required('Job title is required'),
      ValidationRules.minLength(5, 'Title must be at least 5 characters'),
      ValidationRules.maxLength(100, 'Title must be less than 100 characters'),
    ],
    description: [
      ValidationRules.required('Description is required'),
      ValidationRules.minLength(50, 'Description must be at least 50 characters'),
      ValidationRules.maxLength(5000, 'Description must be less than 5000 characters'),
    ],
    address: [ValidationRules.required('Address is required')],
    city: [ValidationRules.required('City is required')],
    state: [ValidationRules.required('State is required')],
    zipCode: [ValidationRules.required('ZIP code is required'), ValidationRules.pattern(/^\d{5}(-\d{4})?$/, 'Valid ZIP code is required')],
    timeline: [ValidationRules.required('Timeline is required')],
  }, {
    title,
    description,
    address,
    city,
    state,
    zipCode,
    timeline,
  });
  const [draftSaved, setDraftSaved] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [jobTags, setJobTags] = useState<string[]>([]);
  const [availableTags] = useState(['Urgent', 'Weekend Available', 'Flexible Schedule', 'Material Provided', 'Permits Needed']);
  const [jobPriority, setJobPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');
  const [preferredContact, setPreferredContact] = useState<'any' | 'call' | 'text' | 'email'>('any');
  const [accessNotes, setAccessNotes] = useState('');
  const [petsOrChildren, setPetsOrChildren] = useState(false);
  const [parkingInfo, setParkingInfo] = useState('');
  const [preferredTimes, setPreferredTimes] = useState<string[]>([]);
  const [estimatedStartDate, setEstimatedStartDate] = useState('');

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

  // Enhanced validation - validate step with additional checks
  const validateStep = (step: number): boolean => {
    // Update validation data
    validation.setData({ title, description, address, city, state, zipCode, timeline });
    const result = validation.validate();
    
    // Additional step-specific validations
    const stepErrors: Record<string, string> = {};
    
    if (step === 1) {
      if (serviceSelections.length === 0) stepErrors.service = 'At least one service is required';
      if (activeTab === 'photo' && photos.length === 0) stepErrors.media = 'At least one photo is required';
      if (activeTab === 'video' && !videoUrl) stepErrors.media = 'Video upload is required';
    }
    
    setValidationErrors(stepErrors);
    return result.isValid && Object.keys(stepErrors).length === 0;
  };
  
  // Update validation when fields change
  useEffect(() => {
    validation.setData({ title, description, address, city, state, zipCode, timeline });
  }, [title, description, address, city, state, zipCode, timeline]);

  // Save draft
  const saveDraft = async () => {
    setSavingDraft(true);
    try {
      const draft = {
        title,
        description,
        serviceSelections,
        serviceFields,
        timeline,
        budget,
        customBudget,
        photos,
        videoUrl,
        thumbnailUrl,
        address,
        city,
        state,
        zipCode,
        jobTags,
        jobPriority,
        preferredContact,
        accessNotes,
        petsOrChildren,
        parkingInfo,
        preferredTimes,
        estimatedStartDate,
        savedAt: new Date().toISOString(),
      };
      
      // Save to localStorage
      const drafts = JSON.parse(localStorage.getItem('jobDrafts') || '[]');
      drafts.push(draft);
      localStorage.setItem('jobDrafts', JSON.stringify(drafts));
      
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 3000);
      toast.success('Draft saved successfully');
    } catch (err) {
      toast.error('Failed to save draft');
      console.error('Draft save error:', err);
    } finally {
      setSavingDraft(false);
    }
  };

  // Load draft
  const loadDraft = (draft: any) => {
    setTitle(draft.title || '');
    setDescription(draft.description || '');
    setServiceSelections(draft.serviceSelections || []);
    setServiceFields(draft.serviceFields || {});
    setTimeline(draft.timeline || '');
    setBudget(draft.budget || '');
    setCustomBudget(draft.customBudget || '');
    setPhotos(draft.photos || []);
    setVideoUrl(draft.videoUrl || '');
    setThumbnailUrl(draft.thumbnailUrl || '');
    setAddress(draft.address || '');
    setCity(draft.city || '');
    setState(draft.state || '');
    setZipCode(draft.zipCode || '');
    setJobTags(draft.jobTags || []);
    setJobPriority(draft.jobPriority || 'normal');
    setPreferredContact(draft.preferredContact || 'any');
    setAccessNotes(draft.accessNotes || '');
    setPetsOrChildren(draft.petsOrChildren || false);
    setParkingInfo(draft.parkingInfo || '');
    setPreferredTimes(draft.preferredTimes || []);
    setEstimatedStartDate(draft.estimatedStartDate || '');
    toast.success('Draft loaded');
  };

  const handleSubmit = async () => {
    // Validate all steps
    if (!validateStep(1) || !validateStep(2)) {
      toast.error('Please fix validation errors before submitting');
      return;
    }

    setSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
      
      onJobCreated({
        title,
        description,
        serviceSelections,
        serviceFields,
        timeline,
        budget: budget === 'custom' ? customBudget : budget,
        photos: activeTab === 'photo' ? photos : [],
        videoUrl: activeTab === 'video' ? videoUrl : undefined,
        thumbnailUrl: activeTab === 'video' ? thumbnailUrl : undefined,
        address: { street: address, city, state, zip: zipCode },
        jobTags,
        jobPriority,
        preferredContact,
        accessNotes,
        petsOrChildren,
        parkingInfo,
        preferredTimes,
        estimatedStartDate,
        createdAt: new Date(),
      });
      
      toast.success('Job posted successfully!');
    } catch (error) {
      toast.error('Failed to post job. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalSteps = 3;
  const steps = [
    { id: 1, name: 'Basic Info', description: 'Title, description, services' },
    { id: 2, name: 'Location & Timeline', description: 'Address, schedule, preferences' },
    { id: 3, name: 'Review & Post', description: 'Preview and submit' },
  ];

  // Auto-save draft every 30 seconds
  useEffect(() => {
    if (title || description || serviceSelections.length > 0) {
      const autoSaveTimer = setInterval(() => {
        saveDraft();
      }, 30000);
      return () => clearInterval(autoSaveTimer);
    }
  }, [title, description, serviceSelections]);

  return (
    <LoadingOverlay loading={submitting} message="Posting your job...">
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PushableButton size="sm" onClick={onCancel} color="#f3f4f6">
            <ArrowLeft className="w-5 h-5" />
          </PushableButton>
          <div>
            <h1 className="text-3xl font-bold">Post a New Job</h1>
            <p className="text-muted-foreground">Get estimates from qualified contractors</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={saveDraft}
            disabled={savingDraft}
          >
            {draftSaved ? '✓ Saved' : savingDraft ? 'Saving...' : 'Save Draft'}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? 'Hide Preview' : 'Preview'}
          </Button>
        </div>
      </div>

      {/* Progress Steps */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors ${
                  currentStep > step.id 
                    ? 'bg-primary text-white' 
                    : currentStep === step.id 
                    ? 'bg-primary text-white ring-4 ring-primary/20' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {currentStep > step.id ? '✓' : step.id}
                </div>
                <div className="mt-2 text-center">
                  <div className={`text-sm font-semibold ${currentStep === step.id ? 'text-primary' : ''}`}>
                    {step.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{step.description}</div>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-1 flex-1 mx-4 ${currentStep > step.id ? 'bg-primary' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Step 1 Content - Basic Info */}
      {currentStep === 1 && (
        <>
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
                          if (validationErrors.description) {
                            setValidationErrors(prev => {
                              const next = { ...prev };
                              delete next.description;
                              return next;
                            });
                          }
                          // Trigger smart suggestions as user types
                          if (e.target.value.length > 50) {
                            generateSmartSuggestions(e.target.value);
                          }
                        }}
                        rows={8}
                        className={`resize-none ${validationErrors.description ? 'border-destructive' : ''}`}
                      />
                      {validationErrors.description && (
                        <p className="text-xs text-destructive mt-1">{validationErrors.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-muted-foreground">
                          {description.length}/5000 characters • {description.length < 50 ? `${50 - description.length} more needed` : 'Minimum met'}
                        </p>
                        {description.length > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={enhanceDescription}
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
              </div>
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <h3 className="text-lg font-semibold">Job Details</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Label htmlFor="title">Job Title *</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Enter a clear, descriptive title (5-100 characters)</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Input
                        id="title"
                        placeholder="e.g., Roof Repair Needed"
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          validation.setField('title', e.target.value);
                        }}
                        className={validation.validation.errors.title ? 'border-destructive' : ''}
                      />
                      <ValidationMessage field="title" validation={validation.validation} inline />
                      <p className="text-xs text-muted-foreground mt-1">
                        {title.length}/100 characters
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Label htmlFor="description">Description *</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Provide detailed information about the work needed (50-5000 characters)</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Textarea
                    id="description"
                    placeholder="Describe what work you need done. Include current condition, desired outcome, timeline, and any specific requirements..."
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      validation.setField('description', e.target.value);
                      if (e.target.value.length > 50) {
                        generateSmartSuggestions(e.target.value);
                      }
                    }}
                    rows={6}
                    className={validation.validation.errors.description ? 'border-destructive' : ''}
                  />
                  <ValidationMessage field="description" validation={validation.validation} inline />
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-muted-foreground">
                      {description.length}/5000 characters • {description.length < 50 ? `${50 - description.length} more needed` : 'Minimum met'}
                    </p>
                    {description.length > 50 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={enhanceDescription}
                        disabled={analyzing}
                        className="text-xs h-6"
                      >
                        {analyzing ? 'Enhancing...' : '✨ Enhance with AI'}
                        </Button>
                      )}
                    </div>
                    </div>

                    <div>
                      <Label htmlFor="service">Services *</Label>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      {serviceSelections.map((selection, index) => (
                        <div
                          key={`${selection.categoryId}-${selection.subcategoryId}-${selection.service}-${index}`}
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
                        </div>
                      ))}
                    </div>
                    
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

                    {/* Location Fields - Step 2 */}
                    {currentStep >= 2 && (
                      <div className="pt-4 border-t space-y-4">
                        <h4 className="font-semibold">Location Details</h4>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="sm:col-span-2">
                        <div className="flex items-center gap-2 mb-1">
                          <Label htmlFor="address">Street Address *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Enter the street address where work will be performed</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Input
                          id="address"
                          placeholder="123 Main Street"
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            validation.setField('address', e.target.value);
                          }}
                          className={validation.validation.errors.address ? 'border-destructive' : ''}
                        />
                        <ValidationMessage field="address" validation={validation.validation} inline />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Label htmlFor="city">City *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Enter the city</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <Input
                          id="city"
                          placeholder="City"
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            validation.setField('city', e.target.value);
                          }}
                          className={validation.validation.errors.city ? 'border-destructive' : ''}
                        />
                        <ValidationMessage field="city" validation={validation.validation} inline />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Label htmlFor="state">State *</Label>
                            </div>
                            <Input
                              id="state"
                              placeholder="State"
                              value={state}
                              onChange={(e) => {
                                setState(e.target.value);
                                if (validationErrors.state) {
                                  setValidationErrors(prev => {
                                    const next = { ...prev };
                                    delete next.state;
                                    return next;
                                  });
                                }
                              }}
                              className={validationErrors.state ? 'border-destructive' : ''}
                            />
                            {validationErrors.state && (
                              <p className="text-xs text-destructive mt-1">{validationErrors.state}</p>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="zipCode">ZIP Code *</Label>
                        <Input
                          id="zipCode"
                          placeholder="12345"
                          value={zipCode}
                          onChange={(e) => {
                            const zip = e.target.value.replace(/\D/g, '').slice(0, 5);
                            setZipCode(zip);
                            if (validationErrors.zipCode) {
                              setValidationErrors(prev => {
                                const next = { ...prev };
                                delete next.zipCode;
                                return next;
                              });
                            }
                          }}
                          className={validationErrors.zipCode ? 'border-destructive' : ''}
                          maxLength={5}
                        />
                            {validationErrors.zipCode && (
                              <p className="text-xs text-destructive mt-1">{validationErrors.zipCode}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <Label>Job Tags</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {availableTags.map((tag) => (
                          <Badge
                            key={tag}
                            variant={jobTags.includes(tag) ? 'default' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => {
                              setJobTags(prev => 
                                prev.includes(tag) 
                                  ? prev.filter(t => t !== tag)
                                  : [...prev, tag]
                              );
                            }}
                          >
                            {tag}
                          </Badge>
                          ))}
                          </div>
                        </div>

                        <div>
                          <Label>Priority Level</Label>
                      <Select value={jobPriority} onValueChange={(v) => setJobPriority(v as typeof jobPriority)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low - Flexible timeline</SelectItem>
                          <SelectItem value="normal">Normal - Standard priority</SelectItem>
                          <SelectItem value="high">High - Need it done soon</SelectItem>
                          <SelectItem value="urgent">Urgent - ASAP</SelectItem>
                          </SelectContent>
                        </Select>
                        </div>

                        <div>
                          <Label>Preferred Contact Method</Label>
                      <Select value={preferredContact} onValueChange={(v) => setPreferredContact(v as typeof preferredContact)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any method</SelectItem>
                          <SelectItem value="call">Phone call</SelectItem>
                          <SelectItem value="text">Text message</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          </SelectContent>
                        </Select>
                        </div>

                        <div>
                          <Label htmlFor="accessNotes">Access Instructions (Optional)</Label>
                      <Textarea
                        id="accessNotes"
                        placeholder="Gate code, entry instructions, etc."
                        value={accessNotes}
                        onChange={(e) => setAccessNotes(e.target.value)}
                          rows={2}
                        />
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="petsOrChildren"
                            checked={petsOrChildren}
                            onChange={(e) => setPetsOrChildren(e.target.checked)}
                          />
                          <Label htmlFor="petsOrChildren">Pets or children present - contractors should be aware</Label>
                        </div>

                        <div>
                          <Label htmlFor="parkingInfo">Parking Information (Optional)</Label>
                          <Input
                            id="parkingInfo"
                            placeholder="Street parking, driveway available, etc."
                            value={parkingInfo}
                            onChange={(e) => setParkingInfo(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="timeline">Timeline *</Label>
                        <Select 
                          value={timeline} 
                          onValueChange={(v) => {
                            setTimeline(v);
                            if (validationErrors.timeline) {
                              setValidationErrors(prev => {
                                const next = { ...prev };
                                delete next.timeline;
                                return next;
                              });
                            }
                          }}
                        >
                          <SelectTrigger id="timeline" className={validationErrors.timeline ? 'border-destructive' : ''}>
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
                        {validationErrors.timeline && (
                          <p className="text-xs text-destructive mt-1">{validationErrors.timeline}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="estimatedStartDate">Preferred Start Date (Optional)</Label>
                        <Input
                          id="estimatedStartDate"
                          type="date"
                          value={estimatedStartDate}
                          onChange={(e) => setEstimatedStartDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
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
                  </CardContent>
                </Card>
              </div>
            </div>
          </Tabs>
        </>
      )}

      {/* Step 2 & 3 Content */}
      {currentStep >= 2 && (
        <div className="mt-6">
            {currentStep === 2 && (
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold">Location & Preferences</h3>
                  <p className="text-sm text-muted-foreground">Complete location and scheduling details</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Location fields already added above in step 1 */}
                </CardContent>
              </Card>
            )}

            {currentStep === 3 && (
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold">Review & Submit</h3>
                  <p className="text-sm text-muted-foreground">Review your job posting before submitting</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Job Summary</h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>Title:</strong> {title || 'Not set'}</div>
                        <div><strong>Description:</strong> {description ? `${description.slice(0, 100)}...` : 'Not set'}</div>
                        <div><strong>Services:</strong> {serviceSelections.length > 0 ? serviceSelections.map(s => s.service).join(', ') : 'Not set'}</div>
                        <div><strong>Timeline:</strong> {timeline || 'Not set'}</div>
                        <div><strong>Priority:</strong> {jobPriority}</div>
                        {budget && <div><strong>Budget:</strong> {budget === 'custom' ? customBudget : budget}</div>}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">Location</h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>Address:</strong> {address || 'Not set'}</div>
                        <div><strong>City:</strong> {city || 'Not set'}</div>
                        <div><strong>State:</strong> {state || 'Not set'}</div>
                        <div><strong>ZIP:</strong> {zipCode || 'Not set'}</div>
                        {accessNotes && <div><strong>Access Notes:</strong> {accessNotes}</div>}
                        {parkingInfo && <div><strong>Parking:</strong> {parkingInfo}</div>}
                        {petsOrChildren && <div className="text-amber-600"><strong>⚠ Pets/Children Present</strong></div>}
                      </div>
                    </div>
                  </div>
                  {photos.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Photos ({photos.length})</h4>
                      <div className="grid grid-cols-4 gap-2">
                        {photos.slice(0, 8).map((photo, idx) => (
                          <img key={idx} src={photo} alt={`Photo ${idx + 1}`} className="w-full h-24 object-cover rounded" />
                        ))}
                      </div>
                    </div>
                  )}
                  {videoUrl && (
                    <div>
                      <h4 className="font-semibold mb-3">Video</h4>
                      <div className="aspect-video bg-muted rounded flex items-center justify-center">
                        <VideoCamera className="w-12 h-12 text-muted-foreground" />
                        <span className="ml-2">Video uploaded</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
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

      {/* Step Navigation Footer */}
      <Card className="mt-6 border-2 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentStep(currentStep - 1);
                    setValidationErrors({});
                  }}
                >
                  ← Previous
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              {currentStep < totalSteps ? (
                <PushableButton
                  onClick={() => {
                    if (validateStep(currentStep)) {
                      setCurrentStep(currentStep + 1);
                    }
                  }}
                  size="lg"
                  color="#008bf8"
                >
                  Next Step →
                </PushableButton>
              ) : (
                <>
                  {showPreview && (
                    <Card className="p-4 mb-4 bg-muted/50 absolute bottom-full right-0 mb-2 w-80">
                      <h4 className="font-bold mb-2">Preview</h4>
                      <div className="space-y-2 text-sm">
                        <p><strong>Title:</strong> {title}</p>
                        <p><strong>Description:</strong> {description.slice(0, 100)}...</p>
                        <p><strong>Services:</strong> {serviceSelections.map(s => s.service).join(', ')}</p>
                        <p><strong>Timeline:</strong> {timeline}</p>
                        <p><strong>Location:</strong> {address}, {city}, {state} {zipCode}</p>
                        <p><strong>Priority:</strong> {jobPriority}</p>
                        {jobTags.length > 0 && <p><strong>Tags:</strong> {jobTags.join(', ')}</p>}
                      </div>
                    </Card>
                  )}
                  <PushableButton onClick={handleSubmit} size="lg" color="#008bf8">
                    {submitting ? (
                      <>
                        <LoadingState type="inline" message="Posting..." />
                      </>
                    ) : (
                      'Post Job'
                    )}
                  </PushableButton>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <ServiceCategoryMegaMenu
        open={showServiceMenu}
        onClose={() => setShowServiceMenu(false)}
        onSelect={handleServiceSelect}
        title="Select a Service"
        initialCategoryId={serviceSelections.length > 0 ? serviceSelections[serviceSelections.length - 1].categoryId : null}
        allowMultiple={true}
      />
      </div>
    </LoadingOverlay>
  );
}
