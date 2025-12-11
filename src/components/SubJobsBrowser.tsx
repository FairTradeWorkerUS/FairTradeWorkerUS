import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/lib/theme/theme-provider';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  CurrencyDollar, 
  Users, 
  Star,
  CheckCircle,
  MagnifyingGlass,
  Play,
  VideoCamera,
} from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import { toast } from 'sonner';

interface SubJobsBrowserProps {
  user?: User;
  onJobSelect?: (job: Job) => void;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'PR'
];

export function SubJobsBrowser({ user, onJobSelect }: SubJobsBrowserProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<'all' | 'emergency' | 'urgent' | 'normal'>('all');
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      // Filter for contractor-posted sub-jobs
      const subJobs = allJobs.filter(job => 
        job.postedByContractor === true && 
        (job.status === 'posted' || job.status === 'bidding')
      );
      setJobs(subJobs);
    } catch (error) {
      console.error('Failed to load sub-jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getJobSize = (cost: { min: number; max: number }) => {
    if (cost.max >= 50000) return 'extra-large';
    if (cost.max >= 20000) return 'large';
    if (cost.max >= 10000) return 'medium';
    return 'small';
  };

  const formatBudget = (cost: { min: number; max: number }) => {
    if (cost.min === cost.max) {
      return `$${cost.max.toLocaleString()}`;
    }
    return `$${cost.min.toLocaleString()} - $${cost.max.toLocaleString()}`;
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = searchTerm === '' || 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.address.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.address.state.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesState = selectedState === 'all' || job.address.state === selectedState;
    const matchesUrgency = selectedUrgency === 'all' || job.urgency === selectedUrgency;
    
    return matchesSearch && matchesState && matchesUrgency;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading sub-jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
          Sub-Jobs from Contractors
        </h2>
        <p className="text-sm text-muted-foreground">
          Find additional work opportunities posted by general contractors
        </p>
      </div>

      {/* Filters - Territory Style */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>State:</span>
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger className="w-[140px]" style={{
              backgroundColor: 'var(--card)',
              border: '1px solid rgba(226, 232, 240, 0.3)'
            }}>
              <SelectValue placeholder="All States" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              {US_STATES.map(state => {
                const stateCount = jobs.filter(j => j.address.state === state).length;
                return stateCount > 0 ? (
                  <SelectItem key={state} value={state}>
                    {state} ({stateCount})
                  </SelectItem>
                ) : null;
              })}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Urgency:</span>
          <div className="flex gap-2">
            <PushableButton
              onClick={() => setSelectedUrgency('all')}
              color={selectedUrgency === 'all' ? (isDark ? '#000000' : '#ffffff') : (isDark ? '#1a1a1a' : '#f5f5f5')}
              textColor={selectedUrgency === 'all' ? (isDark ? '#ffffff' : '#000000') : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className={`button-interactive ${selectedUrgency === 'all' ? 'ring-2 ring-offset-2' : ''}`}
            >
              All
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedUrgency('emergency')}
              color={selectedUrgency === 'emergency' ? (isDark ? '#000000' : '#ffffff') : (isDark ? '#1a1a1a' : '#f5f5f5')}
              textColor={selectedUrgency === 'emergency' ? (isDark ? '#ffffff' : '#000000') : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className={`button-interactive ${selectedUrgency === 'emergency' ? 'ring-2 ring-offset-2' : ''}`}
            >
              Emergency
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedUrgency('urgent')}
              color={selectedUrgency === 'urgent' ? (isDark ? '#000000' : '#ffffff') : (isDark ? '#1a1a1a' : '#f5f5f5')}
              textColor={selectedUrgency === 'urgent' ? (isDark ? '#ffffff' : '#000000') : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className={`button-interactive ${selectedUrgency === 'urgent' ? 'ring-2 ring-offset-2' : ''}`}
            >
              Urgent
            </PushableButton>
            <PushableButton
              onClick={() => setSelectedUrgency('normal')}
              color={selectedUrgency === 'normal' ? (isDark ? '#000000' : '#ffffff') : (isDark ? '#1a1a1a' : '#f5f5f5')}
              textColor={selectedUrgency === 'normal' ? (isDark ? '#ffffff' : '#000000') : (isDark ? '#ffffff' : '#000000')}
              size="sm"
              className={`button-interactive ${selectedUrgency === 'normal' ? 'ring-2 ring-offset-2' : ''}`}
            >
              Normal
            </PushableButton>
          </div>
        </div>

        <div className="flex-1 max-w-md">
          <div className="relative">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search sub-jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              style={{ backgroundColor: 'var(--card)' }}
            />
          </div>
        </div>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-12 text-center">
            <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-bold mb-2">No Sub-Jobs Available</h3>
            <p className="text-muted-foreground">
              {searchTerm || selectedState !== 'all' || selectedUrgency !== 'all'
                ? 'No sub-jobs match your filters. Try adjusting your search.'
                : 'No contractor-posted sub-jobs available at the moment. Check back soon!'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all"
                style={{ backgroundColor: 'var(--card)' }}
                onClick={() => onJobSelect?.(job)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold">{job.title}</h3>
                        <Badge 
                          variant={job.urgency === 'emergency' ? 'destructive' : job.urgency === 'urgent' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {job.urgency.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-600 border-blue-500/20">
                          <Users className="w-3 h-3 mr-1" />
                          Sub-Job
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{job.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{job.address.city}, {job.address.state}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyDollar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold">{formatBudget(job.estimatedCost || { min: 0, max: 0 })}</span>
                    </div>
                    {job.laborHours && (
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{job.laborHours} hours estimated</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{job.bids.length} bid{job.bids.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  <PushableButton
                    size="sm"
                    color="#008bf8"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      onJobSelect?.(job);
                    }}
                  >
                    View Details
                  </PushableButton>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

