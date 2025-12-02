import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  X, 
  Briefcase, 
  MapPin, 
  Calendar, 
  CurrencyDollar,
  Clock,
  CheckCircle,
  Trash
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ServiceCategoryMegaMenu } from '@/components/ServiceCategoryMegaMenu';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import type { ServiceSelection } from '@/types/service-categories';
import { toast } from 'sonner';

interface HireSubcontractorsProps {
  user: User;
  parentJob?: Job; // The main job this is for
}

interface SubJob {
  id: string;
  title: string;
  description: string;
  serviceSelection: ServiceSelection | null;
  estimatedCost: { min: number; max: number };
  laborHours: number;
  urgency: 'normal' | 'urgent' | 'emergency';
  requiredSkills: string[];
}

export function HireSubcontractors({ user, parentJob }: HireSubcontractorsProps) {
  const [subJobs, setSubJobs] = useState<SubJob[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showServiceMenu, setShowServiceMenu] = useState(false);
  const [editingSubJob, setEditingSubJob] = useState<SubJob | null>(null);
  const [isDark, setIsDark] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    serviceSelection: null as ServiceSelection | null,
    estimatedCostMin: '',
    estimatedCostMax: '',
    laborHours: '',
    urgency: 'normal' as 'normal' | 'urgent' | 'emergency',
    requiredSkills: '',
  });

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const handleAddSubJob = () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a job title');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Please enter a job description');
      return;
    }
    if (!formData.serviceSelection) {
      toast.error('Please select a service');
      return;
    }
    if (!formData.estimatedCostMin || !formData.estimatedCostMax) {
      toast.error('Please enter estimated cost range');
      return;
    }

    const newSubJob: SubJob = {
      id: editingSubJob?.id || `subjob-${Date.now()}`,
      title: formData.title,
      description: formData.description,
      serviceSelection: formData.serviceSelection,
      estimatedCost: {
        min: parseFloat(formData.estimatedCostMin),
        max: parseFloat(formData.estimatedCostMax),
      },
      laborHours: parseFloat(formData.laborHours) || 0,
      urgency: formData.urgency,
      requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
    };

    if (editingSubJob) {
      setSubJobs(subJobs.map(j => j.id === editingSubJob.id ? newSubJob : j));
      toast.success('Sub-job updated');
    } else {
      setSubJobs([...subJobs, newSubJob]);
      toast.success('Sub-job added');
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      serviceSelection: null,
      estimatedCostMin: '',
      estimatedCostMax: '',
      laborHours: '',
      urgency: 'normal',
      requiredSkills: '',
    });
    setEditingSubJob(null);
    setShowAddForm(false);
  };

  const handleEdit = (subJob: SubJob) => {
    setEditingSubJob(subJob);
    setFormData({
      title: subJob.title,
      description: subJob.description,
      serviceSelection: subJob.serviceSelection,
      estimatedCostMin: subJob.estimatedCost.min.toString(),
      estimatedCostMax: subJob.estimatedCost.max.toString(),
      laborHours: subJob.laborHours.toString(),
      urgency: subJob.urgency,
      requiredSkills: subJob.requiredSkills.join(', '),
    });
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    setSubJobs(subJobs.filter(j => j.id !== id));
    toast.success('Sub-job removed');
  };

  const handlePostJobs = async () => {
    if (subJobs.length === 0) {
      toast.error('Please add at least one sub-job');
      return;
    }

    try {
      const address = parentJob?.address || user.contractorProfile?.location || {
        street: '',
        city: '',
        state: '',
        zip: '',
        lat: 0,
        lng: 0,
      };

      for (const subJob of subJobs) {
        const job: Job = {
          id: `job-${Date.now()}-${Math.random()}`,
          title: subJob.title,
          description: subJob.description,
          status: 'posted',
          homeownerId: user.id, // Contractor posting as "homeowner" for sub-jobs
          parentJobId: parentJob?.id,
          postedByContractor: true,
          address: {
            street: typeof address === 'object' && 'street' in address ? address.street : '',
            city: typeof address === 'object' && 'city' in address ? address.city : (typeof address === 'string' ? address : ''),
            state: typeof address === 'object' && 'state' in address ? address.state : '',
            zip: typeof address === 'object' && 'zip' in address ? address.zip : '',
            lat: typeof address === 'object' && 'lat' in address ? address.lat : 0,
            lng: typeof address === 'object' && 'lng' in address ? address.lng : 0,
          },
          urgency: subJob.urgency,
          estimatedCost: subJob.estimatedCost,
          laborHours: subJob.laborHours,
          createdAt: new Date(),
          updatedAt: new Date(),
          bids: [],
          messages: [],
          milestones: [],
        };

        await dataStore.saveJob(job);
      }

      toast.success(`Posted ${subJobs.length} sub-job${subJobs.length > 1 ? 's' : ''} to the jobs page!`);
      setSubJobs([]);
      resetForm();
    } catch (error) {
      console.error('Failed to post sub-jobs:', error);
      toast.error('Failed to post sub-jobs. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Hire Subcontractors</h2>
          <p className="text-sm text-muted-foreground">
            Break down bigger projects into specialized sub-jobs. Post multiple sub-jobs at once for efficient crew management.
          </p>
        </div>
        <div className="flex gap-2">
          <PushableButton
            onClick={() => setShowAddForm(!showAddForm)}
            color="#008bf8"
            size="md"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Sub-Job
          </PushableButton>
          {subJobs.length > 0 && (
            <PushableButton
              onClick={handlePostJobs}
              color="#10b981"
              size="md"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Post All ({subJobs.length})
            </PushableButton>
          )}
        </div>
      </div>

      {parentJob && (
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="w-5 h-5 text-primary" />
              <span className="font-semibold">Parent Job:</span>
              <span>{parentJob.title}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{parentJob.address.city}, {parentJob.address.state}</span>
              </div>
              <div className="flex items-center gap-1">
                <CurrencyDollar className="w-4 h-4" />
                <span>${parentJob.estimatedCost?.max?.toLocaleString() || 'N/A'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{editingSubJob ? 'Edit Sub-Job' : 'Add New Sub-Job'}</span>
                  <Button variant="ghost" size="icon" onClick={resetForm}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Job Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Electrical Rough-In"
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>

                <div>
                  <Label>Description *</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the work needed..."
                    rows={4}
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>

                <div>
                  <Label>Service Category *</Label>
                  {formData.serviceSelection ? (
                    <div className="p-3 border rounded-lg bg-card/50 flex items-center justify-between" style={{ border: '1px solid rgba(226, 232, 240, 0.3)' }}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{formData.serviceSelection.service}</div>
                          <div className="text-xs text-muted-foreground truncate">{formData.serviceSelection.subcategory}</div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowServiceMenu(true)}
                        className="flex-shrink-0"
                      >
                        Change
                      </Button>
                    </div>
                  ) : (
                    <PushableButton
                      onClick={() => setShowServiceMenu(true)}
                      color="#f3f4f6"
                      textColor={isDark ? '#ffffff' : '#000000'}
                      size="sm"
                      className="button-interactive w-full"
                    >
                      Select Service
                    </PushableButton>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Cost ($) *</Label>
                    <Input
                      type="number"
                      value={formData.estimatedCostMin}
                      onChange={(e) => setFormData({ ...formData, estimatedCostMin: e.target.value })}
                      placeholder="0"
                      style={{ backgroundColor: 'var(--background)' }}
                    />
                  </div>
                  <div>
                    <Label>Max Cost ($) *</Label>
                    <Input
                      type="number"
                      value={formData.estimatedCostMax}
                      onChange={(e) => setFormData({ ...formData, estimatedCostMax: e.target.value })}
                      placeholder="0"
                      style={{ backgroundColor: 'var(--background)' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Labor Hours</Label>
                    <Input
                      type="number"
                      value={formData.laborHours}
                      onChange={(e) => setFormData({ ...formData, laborHours: e.target.value })}
                      placeholder="0"
                      style={{ backgroundColor: 'var(--background)' }}
                    />
                  </div>
                  <div>
                    <Label>Urgency</Label>
                    <Select value={formData.urgency} onValueChange={(v: any) => setFormData({ ...formData, urgency: v })}>
                      <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Required Skills (comma-separated)</Label>
                  <Input
                    value={formData.requiredSkills}
                    onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
                    placeholder="e.g., Licensed Electrician, 5+ years experience"
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>

                <div className="flex gap-2">
                  <PushableButton
                    onClick={handleAddSubJob}
                    color="#008bf8"
                    size="md"
                    className="flex-1"
                  >
                    {editingSubJob ? 'Update' : 'Add'} Sub-Job
                  </PushableButton>
                  <Button variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {subJobs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Sub-Jobs ({subJobs.length})</h3>
            <PushableButton
              onClick={handlePostJobs}
              color="#10b981"
              size="md"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Post All to Jobs Page
            </PushableButton>
          </div>

          {subJobs.map((subJob) => (
            <Card key={subJob.id} style={{ backgroundColor: 'var(--card)' }}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold">{subJob.title}</h4>
                      <Badge variant={subJob.urgency === 'emergency' ? 'destructive' : subJob.urgency === 'urgent' ? 'default' : 'secondary'}>
                        {subJob.urgency}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{subJob.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      {subJob.serviceSelection && (
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          <span>{subJob.serviceSelection.service}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <CurrencyDollar className="w-4 h-4" />
                        <span>${subJob.estimatedCost.min.toLocaleString()} - ${subJob.estimatedCost.max.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{subJob.laborHours}h</span>
                      </div>
                    </div>
                    {subJob.requiredSkills.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {subJob.requiredSkills.map((skill, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(subJob)}>
                      <Briefcase className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(subJob.id)}>
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {subJobs.length === 0 && !showAddForm && (
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-12 text-center">
            <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Sub-Jobs Yet</h3>
            <p className="text-muted-foreground mb-4">
              Add sub-jobs to break down your bigger projects into manageable pieces
            </p>
            <PushableButton onClick={() => setShowAddForm(true)} color="#008bf8">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Sub-Job
            </PushableButton>
          </CardContent>
        </Card>
      )}

      {showServiceMenu && (
        <ServiceCategoryMegaMenu
          open={showServiceMenu}
          onSelect={(selection) => {
            setFormData({ ...formData, serviceSelection: selection });
            setShowServiceMenu(false);
          }}
          onClose={() => setShowServiceMenu(false)}
        />
      )}
    </div>
  );
}

