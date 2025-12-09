// Territory Page - Comprehensive List View
// Highly intuitive and informational list-only design

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';
import { useTheme } from '@/lib/theme/theme-provider';
import { 
  CheckCircle,
  Lock,
  TrendUp,
  Users,
  CurrencyDollar,
  MapPin,
  ChartBar,
  Buildings,
  House,
  Target,
  Funnel,
  MagnifyingGlass,
  Download,
  Share,
  Calendar,
  Clock,
  Calculator,
  Trophy,
  ArrowUp,
  ArrowDown,
  Info,
  Star,
  Lightning,
  Eye,
  X
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import type { User } from '@/lib/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

interface County {
  id: string;
  fips: string;
  county_name: string;
  state: string;
  population: number;
  rurality: 'rural' | 'small' | 'medium' | 'metro';
  projected_job_output: number;
  priority_status: 'first_priority' | 'second_priority' | 'available';
  owner_id: string | null;
  claimed_at: string | null;
  median_income?: number;
  housing_units?: number;
  growth_rate?: number;
  job_demand_score?: number;
  competition_level?: 'low' | 'medium' | 'high';
  market_potential?: number;
  avg_home_value?: number;
  contractor_density?: number;
  seasonal_demand?: Record<string, number>;
}

interface TerritoryPageProps {
  currentUser: User | null;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'PR'
];

export function TerritoryPage({ currentUser }: TerritoryPageProps) {
  const [counties, setCounties] = useState<County[]>([]);
  const [filteredCounties, setFilteredCounties] = useState<County[]>([]);
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);
  const [showClaimDialog, setShowClaimDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedRurality, setSelectedRurality] = useState<string>('all');
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [sortBy, setSortBy] = useState<'name' | 'population' | 'potential' | 'pricing'>('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCounty, setExpandedCounty] = useState<string | null>(null);

  // Load counties from Supabase
  useEffect(() => {
    const loadCounties = async () => {
      try {
        if (supabase) {
          const { data, error } = await supabase
            .from('territories')
            .select('*')
            .order('county_name');

          if (error) throw error;
          
          if (data && data.length > 0) {
            setCounties(data);
            setFilteredCounties(data);
            setLoading(false);
            return;
          }
        }

        // Fallback: Use demo data
        const demoCounties: County[] = [
          { 
            id: '1', fips: '28071', county_name: 'Lafayette', state: 'MS', 
            population: 54801, rurality: 'small', projected_job_output: 27400500, 
            priority_status: 'available', owner_id: null, claimed_at: null,
            median_income: 45000, housing_units: 22000, growth_rate: 2.5,
            job_demand_score: 75, competition_level: 'low', market_potential: 850000,
            avg_home_value: 125000, contractor_density: 12
          },
          { 
            id: '2', fips: '06037', county_name: 'Los Angeles', state: 'CA', 
            population: 10014009, rurality: 'metro', projected_job_output: 5007004500, 
            priority_status: 'first_priority', owner_id: null, claimed_at: null,
            median_income: 65000, housing_units: 3500000, growth_rate: 1.2,
            job_demand_score: 95, competition_level: 'high', market_potential: 15000000,
            avg_home_value: 650000, contractor_density: 85
          },
          { 
            id: '3', fips: '36061', county_name: 'New York', state: 'NY', 
            population: 1694251, rurality: 'metro', projected_job_output: 847125500, 
            priority_status: 'available', owner_id: null, claimed_at: null,
            median_income: 75000, housing_units: 800000, growth_rate: 0.8,
            job_demand_score: 90, competition_level: 'high', market_potential: 12000000,
            avg_home_value: 750000, contractor_density: 95
          },
          { 
            id: '4', fips: '48201', county_name: 'Harris', state: 'TX', 
            population: 4731145, rurality: 'metro', projected_job_output: 2365572500, 
            priority_status: 'second_priority', owner_id: null, claimed_at: null,
            median_income: 55000, housing_units: 1800000, growth_rate: 3.5,
            job_demand_score: 88, competition_level: 'medium', market_potential: 11000000,
            avg_home_value: 250000, contractor_density: 45
          },
          { 
            id: '5', fips: '17031', county_name: 'Cook', state: 'IL', 
            population: 5275541, rurality: 'metro', projected_job_output: 2637770500, 
            priority_status: 'available', owner_id: null, claimed_at: null,
            median_income: 60000, housing_units: 2100000, growth_rate: 1.5,
            job_demand_score: 85, competition_level: 'medium', market_potential: 10000000,
            avg_home_value: 280000, contractor_density: 52
          },
        ];
        setCounties(demoCounties);
        setFilteredCounties(demoCounties);
      } catch (error) {
        console.error('Failed to load counties:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCounties();
  }, []);

  // Filter and sort counties
  useEffect(() => {
    let filtered = [...counties];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(county => 
        county.county_name.toLowerCase().includes(query) ||
        county.state.toLowerCase().includes(query) ||
        county.fips.includes(query)
      );
    }

    // State filter
    if (selectedState !== 'all') {
      filtered = filtered.filter(county => county.state === selectedState);
    }

    // Rurality filter
    if (selectedRurality !== 'all') {
      filtered = filtered.filter(county => county.rurality === selectedRurality);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.county_name.localeCompare(b.county_name);
        case 'population':
          return b.population - a.population;
        case 'potential':
          return (b.market_potential || 0) - (a.market_potential || 0);
        case 'pricing':
          const getPricing = (county: County) => {
            const base = county.rurality === 'metro' ? 5000 : 
                        county.rurality === 'medium' ? 3000 :
                        county.rurality === 'small' ? 2000 : 1000;
            return base + (county.population / 10000);
          };
          return getPricing(b) - getPricing(a);
        default:
          return 0;
      }
    });

    setFilteredCounties(filtered);
  }, [counties, searchQuery, selectedState, selectedRurality, sortBy]);

  const getPricing = (county: County) => {
    const base = county.rurality === 'metro' ? 5000 : 
                county.rurality === 'medium' ? 3000 :
                county.rurality === 'small' ? 2000 : 1000;
    return base + (county.population / 10000);
  };

  const getCountyColor = (county: County) => {
    if (county.owner_id) return '#ef4444'; // Red for claimed
    if (county.priority_status === 'first_priority') return '#10b981'; // Green for first priority
    if (county.priority_status === 'second_priority') return '#f59e0b'; // Amber for second priority
    return '#6b7280'; // Gray for available
  };

  const handleCountyClick = (county: County) => {
    setSelectedCounty(county);
    setShowClaimDialog(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading territories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Territories</h1>
        <p className="text-muted-foreground">
          Explore and claim exclusive territories across the United States
        </p>
      </div>

      {/* Filters and Controls */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search counties by name, state, or FIPS code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Type:</span>
                <div className="flex gap-2">
                  {['all', 'rural', 'small', 'medium', 'metro'].map((type) => (
                    <PushableButton
                      key={type}
                      onClick={() => setSelectedRurality(type)}
                      color={selectedRurality === type ? '#008bf8' : '#f3f4f6'}
                      textColor={selectedRurality === type ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                      size="sm"
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </PushableButton>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">State:</span>
                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    {US_STATES.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Sort:</span>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="population">Population</SelectItem>
                    <SelectItem value="potential">Market Potential</SelectItem>
                    <SelectItem value="pricing">Pricing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing <strong>{filteredCounties.length}</strong> of <strong>{counties.length}</strong> counties
        </p>
      </div>

      {/* Territory List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredCounties.map((county, index) => {
            const isAvailable = !county.owner_id;
            const isExpanded = expandedCounty === county.id;
            const pricing = getPricing(county);
            const color = getCountyColor(county);

            return (
              <motion.div
                key={county.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.02 }}
              >
                <Card className={`overflow-hidden transition-all hover:shadow-lg ${
                  county.owner_id ? 'border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20' : ''
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      {/* Main Info */}
                      <div className="flex-1">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-2xl font-bold">{county.county_name}, {county.state}</h3>
                              <Badge 
                                variant={isAvailable ? "default" : "secondary"}
                                className={isAvailable ? "bg-green-500" : "bg-amber-500"}
                              >
                                {isAvailable ? (
                                  <>
                                    <CheckCircle className="w-3 h-3 mr-1" weight="fill" />
                                    Available
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-3 h-3 mr-1" weight="fill" />
                                    Claimed
                                  </>
                                )}
                              </Badge>
                              {county.priority_status === 'first_priority' && (
                                <Badge variant="outline" className="border-green-500 text-green-700 dark:text-green-400">
                                  <Star className="w-3 h-3 mr-1" weight="fill" />
                                  First Priority
                                </Badge>
                              )}
                              {county.priority_status === 'second_priority' && (
                                <Badge variant="outline" className="border-amber-500 text-amber-700 dark:text-amber-400">
                                  <Lightning className="w-3 h-3 mr-1" weight="fill" />
                                  Second Priority
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                              FIPS: {county.fips} • {county.rurality.charAt(0).toUpperCase() + county.rurality.slice(1)} Area
                            </p>

                            {/* Key Metrics Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                              <div className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-500" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Population</p>
                                  <p className="text-lg font-semibold">{formatNumber(county.population)}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <CurrencyDollar className="w-5 h-5 text-green-500" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Market Potential</p>
                                  <p className="text-lg font-semibold">
                                    {county.market_potential ? formatCurrency(county.market_potential) : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Target className="w-5 h-5 text-purple-500" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Job Demand Score</p>
                                  <p className="text-lg font-semibold">
                                    {county.job_demand_score || 'N/A'}
                                    {county.job_demand_score && <span className="text-xs text-muted-foreground">/100</span>}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calculator className="w-5 h-5 text-orange-500" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Monthly Fee</p>
                                  <p className="text-lg font-semibold">{formatCurrency(pricing)}</p>
                                </div>
                              </div>
                            </div>

                            {/* Expanded Details */}
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-4 pt-4 border-t space-y-3"
                              >
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                  {county.median_income && (
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Median Income</p>
                                      <p className="font-semibold">{formatCurrency(county.median_income)}</p>
                                    </div>
                                  )}
                                  {county.housing_units && (
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Housing Units</p>
                                      <p className="font-semibold">{formatNumber(county.housing_units)}</p>
                                    </div>
                                  )}
                                  {county.avg_home_value && (
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Avg Home Value</p>
                                      <p className="font-semibold">{formatCurrency(county.avg_home_value)}</p>
                                    </div>
                                  )}
                                  {county.growth_rate !== undefined && (
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Growth Rate</p>
                                      <p className="font-semibold flex items-center gap-1">
                                        {county.growth_rate > 0 ? (
                                          <ArrowUp className="w-4 h-4 text-green-500" />
                                        ) : (
                                          <ArrowDown className="w-4 h-4 text-red-500" />
                                        )}
                                        {county.growth_rate}%
                                      </p>
                                    </div>
                                  )}
                                  {county.competition_level && (
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Competition</p>
                                      <Badge variant="outline" className={
                                        county.competition_level === 'low' ? 'border-green-500 text-green-700' :
                                        county.competition_level === 'high' ? 'border-red-500 text-red-700' :
                                        'border-amber-500 text-amber-700'
                                      }>
                                        {county.competition_level.charAt(0).toUpperCase() + county.competition_level.slice(1)}
                                      </Badge>
                                    </div>
                                  )}
                                  {county.contractor_density && (
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Contractor Density</p>
                                      <p className="font-semibold">{county.contractor_density} per 10K</p>
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Projected Job Output</p>
                                  <p className="font-semibold">{formatNumber(county.projected_job_output)} jobs/year</p>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        <Button
                          variant={isExpanded ? "outline" : "ghost"}
                          size="sm"
                          onClick={() => setExpandedCounty(isExpanded ? null : county.id)}
                        >
                          <Info className="w-4 h-4 mr-2" />
                          {isExpanded ? 'Less' : 'More'} Info
                        </Button>
                        {isAvailable && (
                          <Button
                            onClick={() => handleCountyClick(county)}
                            className="bg-primary hover:bg-primary/90"
                          >
                            <Trophy className="w-4 h-4 mr-2" />
                            Claim Territory
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredCounties.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No territories found</h3>
            <p className="text-muted-foreground">
              Try adjusting your filters or search query
            </p>
          </CardContent>
        </Card>
      )}

      {/* Claim Dialog */}
      <Dialog open={showClaimDialog} onOpenChange={setShowClaimDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Claim Territory</DialogTitle>
            <DialogDescription>
              Claim exclusive rights to {selectedCounty?.county_name}, {selectedCounty?.state}
            </DialogDescription>
          </DialogHeader>
          {selectedCounty && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Monthly Fee</p>
                  <p className="text-2xl font-bold">{formatCurrency(getPricing(selectedCounty))}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Market Potential</p>
                  <p className="text-2xl font-bold">
                    {selectedCounty.market_potential ? formatCurrency(selectedCounty.market_potential) : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowClaimDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              toast.success(`Territory claim initiated for ${selectedCounty?.county_name}`);
              setShowClaimDialog(false);
            }}>
              Confirm Claim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
