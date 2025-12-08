import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MagnifyingGlass, Users, Star, MapPin, Wrench, Funnel } from '@phosphor-icons/react';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ContractorCard } from './ContractorCard';
import { ContractorProfileModal } from './ContractorProfileModal';
import { ServiceCategoryMegaMenu } from './ServiceCategoryMegaMenu';
import { dataStore } from '@/lib/store';
import type { User } from '@/lib/types';
import type { ServiceSelection } from '@/types/service-categories';
import { matchContractorsToJob, isBestMatch } from '@/lib/contractor-matching';
import { AdvancedSearchAndFilter } from './AdvancedSearchAndFilter';
import { EmptyState } from './EmptyState';
import { LoadingState, SkeletonLoader } from './EnhancedLoadingState';
import { EnhancedExport } from './EnhancedExport';
// LIGHTSPEED: Virtual scrolling for large lists
import { VirtualizedList } from './VirtualizedList';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'PR'
];

export function ContractorBrowser() {
  const [contractors, setContractors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContractor, setSelectedContractor] = useState<User | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceSelection | null>(null);
  const [showServiceMenu, setShowServiceMenu] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'match' | 'distance' | 'availability'>('rating');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [isDark, setIsDark] = useState(false);
  const [filteredContractors, setFilteredContractors] = useState<User[]>([]);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    loadContractors();
  }, []);

  const loadContractors = async () => {
    setLoading(true);
    try {
      const allUsers = await dataStore.getUsers();
      const contractorUsers = allUsers.filter(u => u.role === 'contractor' && u.contractorProfile);
      setContractors(contractorUsers);
    } catch (error) {
      console.error('Failed to load contractors:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter and match contractors
  const filteredAndMatchedContractors = useMemo(() => {
    let filtered = contractors.filter(contractor => {
      // State filter
      if (selectedState !== 'all') {
        const contractorState = contractor.contractorProfile?.location?.address?.split(',').pop()?.trim();
        if (contractorState !== selectedState) return false;
      }
      
      // Search filter
      return contractor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contractor.contractorProfile?.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
        contractor.contractorProfile?.specialties?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    });

    // Filter by service if selected
    if (selectedService) {
      filtered = filtered.filter(contractor => {
        const profile = contractor.contractorProfile;
        if (!profile?.serviceSpecialties) return false;
        
        return profile.serviceSpecialties.some(spec =>
          spec.categoryId === selectedService.categoryId &&
          spec.subcategoryId === selectedService.subcategoryId &&
          spec.services.includes(selectedService.service)
        );
      });
    }

    // Match contractors if service is selected
    if (selectedService) {
      // Create a mock job for matching
      const mockJob = {
        id: 'match-job',
        title: selectedService.service,
        description: '',
        status: 'posted' as const,
        homeownerId: '',
        address: { street: '', city: '', state: '', zip: '', lat: 0, lng: 0 },
        urgency: 'normal' as const,
        estimatedCost: { min: 0, max: 0 },
        laborHours: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        bids: [],
        messages: [],
        milestones: []
      };

      const matches = matchContractorsToJob(filtered, mockJob as any, selectedService);
      return matches.map(m => ({
        contractor: m.contractor,
        match: m
      }));
    }

    return filtered.map(c => ({ contractor: c, match: null }));
  }, [contractors, searchTerm, selectedService, selectedState]);

  // Sort contractors
  const sortedContractors = useMemo(() => {
    const sorted = [...filteredAndMatchedContractors];
    
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'match':
          if (!a.match || !b.match) return 0;
          return b.match.matchScore - a.match.matchScore;
        case 'rating':
          const ratingA = a.contractor.contractorProfile?.rating || 0;
          const ratingB = b.contractor.contractorProfile?.rating || 0;
          return ratingB - ratingA;
        case 'distance':
          if (!a.match || !b.match) return 0;
          return a.match.matchBreakdown.distanceScore - b.match.matchBreakdown.distanceScore;
        case 'availability':
          const availA = a.contractor.contractorProfile?.availability === 'available' ? 1 : 0;
          const availB = b.contractor.contractorProfile?.availability === 'available' ? 1 : 0;
          return availB - availA;
        default:
          return 0;
      }
    });

    return sorted;
  }, [filteredAndMatchedContractors, sortBy]);

  if (loading) {
    return <SkeletonLoader variant="grid" count={6} className="p-6" />;
  }

  return (
    <div className="min-h-screen">
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-4 mb-4">
              <Users className="w-10 h-10 text-primary" weight="fill" />
              <h1 className="text-4xl md:text-5xl font-bold">Browse Contractors</h1>
            </div>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Find and connect with verified professional contractors in your area
            </p>
          </div>
          {/* Filter Section - Territory Style */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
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
                    const stateCount = contractors.filter(c => {
                      const contractorState = c.contractorProfile?.location?.address?.split(',').pop()?.trim();
                      return contractorState === state;
                    }).length;
                    return (
                      <SelectItem key={state} value={state}>
                        {state} ({stateCount})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Sort:</span>
              <div className="flex gap-2">
                <PushableButton
                  onClick={() => setSortBy('rating')}
                  color={sortBy === 'rating' ? '#008bf8' : '#f3f4f6'}
                  textColor={sortBy === 'rating' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                  size="sm"
                  className="button-interactive"
                >
                  Rating
                </PushableButton>
                <PushableButton
                  onClick={() => setSortBy('match')}
                  color={sortBy === 'match' ? '#008bf8' : '#f3f4f6'}
                  textColor={sortBy === 'match' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                  size="sm"
                  className="button-interactive"
                >
                  Match
                </PushableButton>
                <PushableButton
                  onClick={() => setSortBy('availability')}
                  color={sortBy === 'availability' ? '#008bf8' : '#f3f4f6'}
                  textColor={sortBy === 'availability' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                  size="sm"
                  className="button-interactive"
                >
                  Available
                </PushableButton>
              </div>
            </div>

            <div className="flex-1">
              <div className="relative max-w-md">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search by name, skill, or specialty..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  style={{ backgroundColor: 'var(--card)' }}
                />
              </div>
            </div>

            {selectedService ? (
              <div className="p-2 border rounded-lg bg-card/50 flex items-center justify-between" style={{ border: '1px solid rgba(226, 232, 240, 0.3)' }}>
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Wrench className="w-4 h-4 text-primary flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{selectedService.service}</div>
                    <div className="text-xs text-muted-foreground truncate">{selectedService.subcategory}</div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedService(null);
                    setShowServiceMenu(true);
                  }}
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
                className="button-interactive"
              >
                <Funnel className="w-4 h-4 mr-2" />
                Filter by Service
              </PushableButton>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Expanded Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 text-center" style={{ backgroundColor: 'var(--card)' }}>
            <div className="text-2xl font-bold text-primary mb-1">{sortedContractors.length}</div>
            <div className="text-sm text-muted-foreground">Total Contractors</div>
          </Card>
          <Card className="p-4 text-center" style={{ backgroundColor: 'var(--card)' }}>
            <div className="text-2xl font-bold text-accent mb-1">
              {sortedContractors.filter(c => c.contractor.contractorProfile?.availability === 'available').length}
            </div>
            <div className="text-sm text-muted-foreground">Available Now</div>
          </Card>
          <Card className="p-4 text-center" style={{ backgroundColor: 'var(--card)' }}>
            <div className="text-2xl font-bold text-green-600 mb-1">
              {sortedContractors.filter(c => c.contractor.contractorProfile?.verified).length}
            </div>
            <div className="text-sm text-muted-foreground">Verified</div>
          </Card>
          <Card className="p-4 text-center" style={{ backgroundColor: 'var(--card)' }}>
            <div className="text-2xl font-bold text-primary mb-1">
              {Math.round(sortedContractors.reduce((sum, c) => sum + (c.contractor.contractorProfile?.rating || 0), 0) / (sortedContractors.length || 1))}
            </div>
            <div className="text-sm text-muted-foreground">Avg Rating</div>
          </Card>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Star className="w-6 h-6 text-accent" weight="fill" />
            <h2 className="text-2xl font-bold">
              {selectedService ? `${selectedService.service} Contractors` : searchTerm ? 'Search Results' : 'All Contractors'}
            </h2>
            <Badge variant="secondary">{sortedContractors.length}</Badge>
          </div>
        </div>

        {sortedContractors.length === 0 ? (
          <EmptyState
            type="users"
            title="No Contractors Found"
            description={searchTerm ? 'Try a different search term or clear filters' : 'No contractors available'}
            actionLabel="Clear Filters"
            onAction={() => { setSearchTerm(''); setSelectedService(null); }}
            size="lg"
          />
        ) : (
          <>
          <div className="flex justify-end mb-4">
            <EnhancedExport
              data={sortedContractors.map(({ contractor, match }) => ({
                name: contractor.name,
                rating: contractor.contractorProfile?.rating || 0,
                completedJobs: contractor.contractorProfile?.completedJobs || 0,
                hourlyRate: contractor.contractorProfile?.hourlyRate || 0,
                location: contractor.contractorProfile?.location.address || '',
                specialties: contractor.contractorProfile?.specialties?.join(', ') || '',
                matchScore: match?.matchScore || 0,
                verified: contractor.contractorProfile?.verified || false,
              }))}
              filename={`contractors-${new Date().toISOString().split('T')[0]}`}
              title="Contractors Export"
              formats={['csv', 'json', 'excel']}
              variant="button"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedContractors.map(({ contractor, match }) => (
              <motion.div
                key={contractor.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                {match && isBestMatch(match) && (
                  <Badge className="absolute top-2 right-2 z-10 bg-accent text-white">
                    Best Match
                  </Badge>
                )}
                {match && (
                  <Badge variant="secondary" className="absolute top-2 left-2 z-10">
                    {Math.round(match.matchScore)}% Match
                  </Badge>
                )}
                <ContractorCard
                  contractor={{
                    id: contractor.id,
                    name: contractor.name,
                    avatar: contractor.avatar,
                    rating: contractor.contractorProfile?.rating || 0,
                    completedJobs: contractor.contractorProfile?.completedJobs || 0,
                    hourlyRate: contractor.contractorProfile?.hourlyRate,
                    specialties: contractor.contractorProfile?.specialties,
                    location: contractor.contractorProfile?.location.address,
                    verified: contractor.contractorProfile?.verified,
                  }}
                  onSelect={() => setSelectedContractor(contractor)}
                  showActions
                />
              </motion.div>
            ))}
          </div>
          </>
        )}
      </div>

      {selectedContractor && (
        <ContractorProfileModal
          contractor={selectedContractor}
          open={!!selectedContractor}
          onClose={() => setSelectedContractor(null)}
          onContact={() => {
            console.log('Contact contractor:', selectedContractor.name);
          }}
        />
      )}
    </div>
  );
}
