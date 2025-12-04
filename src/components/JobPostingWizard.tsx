import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Sparkle,
  Lightbulb,
  Target,
  Clock,
  MapPin,
  CurrencyDollar,
  FileText,
  Camera,
  VideoCamera
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { JobPostingSuggestions } from '@/components/JobPostingSuggestions';
import type { ServiceSelection } from '@/types/service-categories';

interface JobPostingWizardProps {
  onComplete: (jobData: any) => void;
  onCancel: () => void;
}

interface WizardStep {
  id: string;
  title: string;
  description: string;
  icon: any;
  required: boolean;
}

const wizardSteps: WizardStep[] = [
  {
    id: 'service',
    title: 'Select Service',
    description: 'Choose the type of service you need',
    icon: Target,
    required: true
  },
  {
    id: 'details',
    title: 'Job Details',
    description: 'Describe your project',
    icon: FileText,
    required: true
  },
  {
    id: 'media',
    title: 'Add Media',
    description: 'Upload photos or video (optional)',
    icon: Camera,
    required: false
  },
  {
    id: 'budget',
    title: 'Budget & Timeline',
    description: 'Set your budget and timeline',
    icon: CurrencyDollar,
    required: true
  },
  {
    id: 'review',
    title: 'Review & Post',
    description: 'Review your job posting',
    icon: CheckCircle,
    required: true
  }
];

export function JobPostingWizard({ onComplete, onCancel }: JobPostingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [jobData, setJobData] = useState<any>({});

  const progress = ((currentStep + 1) / wizardSteps.length) * 100;
  const currentStepData = wizardSteps[currentStep];

  const handleNext = () => {
    if (currentStep < wizardSteps.length - 1) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepComplete = (stepId: string, data: any) => {
    setJobData(prev => ({ ...prev, [stepId]: data }));
    setCompletedSteps(prev => new Set([...prev, currentStep]));
  };

  const canProceed = () => {
    // Validation logic per step
    switch (currentStepData.id) {
      case 'service':
        return !!jobData.service;
      case 'details':
        return !!jobData.title && !!jobData.description;
      case 'budget':
        return !!jobData.budget && !!jobData.timeline;
      default:
        return true;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Progress Header */}
      <Card className="glass-card border-0">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-2xl mb-2">Create Job Posting</CardTitle>
              <p className="text-sm text-muted-foreground">
                Step {currentStep + 1} of {wizardSteps.length}: {currentStepData.title}
              </p>
            </div>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {Math.round(progress)}% Complete
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between mt-4">
            {wizardSteps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = completedSteps.has(index);
              const isCurrent = index === currentStep;
              
              return (
                <div
                  key={step.id}
                  className={`flex flex-col items-center gap-2 flex-1 ${
                    index < wizardSteps.length - 1 ? 'border-r border-border/50' : ''
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? 'bg-green-500 text-white'
                        : isCurrent
                        ? 'bg-primary text-white'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Icon className="w-5 h-5" weight={isCompleted || isCurrent ? 'fill' : 'regular'} />
                  </div>
                  <div className="text-center">
                    <p className={`text-xs font-medium ${
                      isCurrent ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                      {step.title}
                    </p>
                    {step.required && (
                      <span className="text-xs text-red-500">*</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardHeader>
      </Card>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <currentStepData.icon className="w-6 h-6 text-primary" />
                    {currentStepData.title}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {currentStepData.description}
                  </p>
                </CardHeader>
                <CardContent>
                  {/* Step content will be rendered here based on currentStep */}
                  <div className="min-h-[400px] flex items-center justify-center">
                    <p className="text-muted-foreground">Step content for {currentStepData.id}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {/* Smart Suggestions */}
              {currentStep === 0 && jobData.service && (
                <JobPostingSuggestions
                  selectedService={jobData.service}
                  selectedCategory={jobData.service?.categoryId}
                  budget={jobData.budget}
                />
              )}

              {/* Tips Card */}
              <Card className="glass-card border-0 bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    Pro Tip
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {currentStep === 0 && 'Selecting the right service category helps contractors find your job faster.'}
                    {currentStep === 1 && 'Be specific! Detailed descriptions get 3x more contractor responses.'}
                    {currentStep === 2 && 'Photos and videos help contractors understand the scope better and provide accurate estimates.'}
                    {currentStep === 3 && 'Setting a realistic budget range helps contractors submit relevant bids.'}
                    {currentStep === 4 && 'Review all details before posting. You can always edit later.'}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={currentStep === 0 ? onCancel : handleBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              {currentStep === 0 ? 'Cancel' : 'Back'}
            </Button>

            <div className="flex items-center gap-4">
              {currentStep < wizardSteps.length - 1 ? (
                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-2"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={() => onComplete(jobData)}
                  disabled={!canProceed()}
                  className="flex items-center gap-2"
                >
                  <Sparkle className="w-4 h-4" />
                  Post Job
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

