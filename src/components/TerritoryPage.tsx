import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';
import { useTheme } from '@/lib/theme/theme-provider';
import { 
  MapTrifold, 
  ListBullets, 
  CheckCircle,
  Lock,
  TrendUp,
  Users,
  CurrencyDollar,
  X,
  Warning,
  MapPin,
  ChartBar,
  Buildings,
  House,
  Target,
  Funnel,
  MagnifyingGlass,
  ArrowsClockwise,
  Star,
  Lightning,
  Graph,
  Eye,
  EyeSlash,
  Download,
  Share,
  Calendar,
  Clock,
  Calculator,
  Trophy,
  Flame as Fire,
  ArrowUp,
  ArrowDown,
  Equals,
  Info,
  Question
} from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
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
import { MapContainer, TileLayer, GeoJSON, useMap, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { User } from '@/lib/types';

// Fix for default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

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
  // Enhanced analytics fields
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

function MapZoom({ state }: { state: string | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (state && state !== 'all') {
      // Zoom to state bounds (simplified - in production use actual state boundaries)
      map.setView([39.8283, -98.5795], 6);
    } else {
      map.setView([39.8283, -98.5795], 4);
    }
  }, [state, map]);
  
  return null;
}

export function TerritoryPage({ currentUser }: TerritoryPageProps) {
  const [view, setView] = useState<'map' | 'list'>('map');
  const [counties, setCounties] = useState<County[]>([]);
  const [filteredCounties, setFilteredCounties] = useState<County[]>([]);
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);
  const [showClaimDialog, setShowClaimDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedRurality, setSelectedRurality] = useState<string>('all');
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [countyBoundaries, setCountyBoundaries] = useState<any>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [sortBy, setSortBy] = useState<'name' | 'population' | 'potential' | 'pricing'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'detailed'>('grid');
  const [comparisonMode, setComparisonMode] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<Set<string>>(new Set());
  const [analyticsView, setAnalyticsView] = useState<'overview' | 'demographics' | 'market' | 'competition'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Load U.S. county boundaries GeoJSON
  useEffect(() => {
    const loadCountyBoundaries = async () => {
      try {
        // Using a public GeoJSON source for U.S. counties
        const response = await fetch('https://raw.githubusercontent.com/plotly/datasets/master/geojson-counties-fips.json');
        if (response.ok) {
          const data = await response.json();
          setCountyBoundaries(data);
        } else {
          console.warn('Failed to load county boundaries, using fallback');
        }
      } catch (error) {
        console.warn('Error loading county boundaries:', error);
        // Continue without boundaries - will use markers instead
      }
    };

    loadCountyBoundaries();
  }, []);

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

        // Fallback: Use demo data if Supabase not configured or no data
        const demoCounties: County[] = [
          { id: '1', fips: '28071', county_name: 'Lafayette', state: 'MS', population: 54801, rurality: 'small', projected_job_output: 27400500, priority_status: 'available', owner_id: null, claimed_at: null },
          { id: '2', fips: '06037', county_name: 'Los Angeles', state: 'CA', population: 10014009, rurality: 'metro', projected_job_output: 5007004500, priority_status: 'available', owner_id: null, claimed_at: null },
          { id: '3', fips: '36061', county_name: 'New York', state: 'NY', population: 1694251, rurality: 'metro', projected_job_output: 847125500, priority_status: 'available', owner_id: null, claimed_at: null },
          { id: '4', fips: '48201', county_name: 'Harris', state: 'TX', population: 4731145, rurality: 'metro', projected_job_output: 2365572500, priority_status: 'available', owner_id: null, claimed_at: null },
          { id: '5', fips: '17031', county_name: 'Cook', state: 'IL', population: 5275541, rurality: 'metro', projected_job_output: 2637770500, priority_status: 'available', owner_id: null, claimed_at: null },
        ];
        setCounties(demoCounties);
        setFilteredCounties(demoCounties);
      } catch (error) {
        console.error('Failed to load counties:', error);
        // Use demo data on error
        const demoCounties: County[] = [
          { id: '1', fips: '28071', county_name: 'Lafayette', state: 'MS', population: 54801, rurality: 'small', projected_job_output: 27400500, priority_status: 'available', owner_id: null, claimed_at: null },
          { id: '2', fips: '06037', county_name: 'Los Angeles', state: 'CA', population: 10014009, rurality: 'metro', projected_job_output: 5007004500, priority_status: 'available', owner_id: null, claimed_at: null },
        ];
        setCounties(demoCounties);
        setFilteredCounties(demoCounties);
      } finally {
        setLoading(false);
      }
    };

    loadCounties();

    // Subscribe to realtime updates
    if (supabase) {
      const channel = supabase
        .channel('territories-changes')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'territories' },
          (payload) => {
            if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
              setCounties(prev => {
                const updated = [...prev];
                const index = updated.findIndex(c => c.id === payload.new.id);
                if (index >= 0) {
                  updated[index] = payload.new as County;
                } else {
                  updated.push(payload.new as County);
                }
                return updated;
              });
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, []);

  // Calculate enhanced analytics for counties
  const calculateMarketPotential = (county: County): number => {
    const basePotential = county.population * 500; // Base $500 per person
    const ruralityMultiplier = {
      rural: 0.3,
      small: 0.6,
      medium: 1.0,
      metro: 2.5
    };
    return Math.round(basePotential * ruralityMultiplier[county.rurality]);
  };

  const calculateJobDemandScore = (county: County): number => {
    const populationScore = Math.min(county.population / 10000, 10) * 3;
    const ruralityScore = {
      rural: 2,
      small: 4,
      medium: 7,
      metro: 10
    }[county.rurality];
    return Math.round((populationScore + ruralityScore) / 2);
  };

  const calculateCompetitionLevel = (county: County): 'low' | 'medium' | 'high' => {
    if (county.population < 50000) return 'low';
    if (county.population < 500000) return 'medium';
    return 'high';
  };

  // Enhance counties with calculated analytics
  const enhancedCounties = useMemo(() => {
    return counties.map(county => ({
      ...county,
      market_potential: county.market_potential || calculateMarketPotential(county),
      job_demand_score: county.job_demand_score || calculateJobDemandScore(county),
      competition_level: county.competition_level || calculateCompetitionLevel(county),
      median_income: county.median_income || Math.round(county.population * 0.4 + 30000),
      housing_units: county.housing_units || Math.round(county.population * 0.4),
      growth_rate: county.growth_rate || (county.rurality === 'metro' ? 2.5 : county.rurality === 'medium' ? 1.8 : 0.5),
      avg_home_value: county.avg_home_value || Math.round(county.population * 8 + 150000),
      contractor_density: county.contractor_density || (county.rurality === 'metro' ? 0.8 : county.rurality === 'medium' ? 0.5 : 0.2),
    }));
  }, [counties]);

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...enhancedCounties];

    // State filter
    if (selectedState !== 'all') {
      filtered = filtered.filter(c => c.state === selectedState);
    }

    // Rurality filter
    if (selectedRurality !== 'all') {
      filtered = filtered.filter(c => c.rurality === selectedRurality);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.county_name.toLowerCase().includes(query) ||
        c.state.toLowerCase().includes(query) ||
        c.fips.includes(query)
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'population':
          return b.population - a.population;
        case 'potential':
          return (b.market_potential || 0) - (a.market_potential || 0);
        case 'pricing':
          return getPricing(b).initial - getPricing(a).initial;
        default:
          return a.county_name.localeCompare(b.county_name);
      }
    });

    setFilteredCounties(filtered);
  }, [enhancedCounties, selectedState, selectedRurality, searchQuery, sortBy]);

  const getCountyColor = (county: County): string => {
    if (county.owner_id === currentUser?.id) return '#1a56db';
    if (county.priority_status !== 'available') return '#ef4444';
    return '#10b981';
  };

  const getPricing = (county: County) => {
    const pricing = {
      rural: { initial: 2500, monthly: 99 },
      small: { initial: 5000, monthly: 199 },
      medium: { initial: 10000, monthly: 399 },
      metro: { initial: 25000, monthly: 799 }
    };
    return pricing[county.rurality];
  };

  const handleCountyClick = (county: County) => {
    if (county.priority_status !== 'available') {
      toast.info('This territory is already claimed');
      return;
    }
    setSelectedCounty(county);
    setShowClaimDialog(true);
  };

  const handleClaim = async () => {
    if (!selectedCounty || !currentUser) {
      toast.error('Please sign in to claim a territory');
      return;
    }

    try {
      // Use Supabase Edge Function
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
      
      if (!supabaseUrl || !supabaseAnonKey) {
        // Fallback: Use local API if Supabase not configured
        const response = await fetch('/api/territories/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fips: selectedCounty.fips,
            userId: currentUser.id
          })
        });

        if (!response.ok) {
          throw new Error('Claim failed');
        }

        toast.success('Claim submitted!', {
          description: 'Processing your claim...'
        });
        setShowClaimDialog(false);
        setSelectedCounty(null);
        return;
      }

      // Call Supabase Edge Function
      const { data, error } = await supabase?.functions.invoke('claim_territory', {
        body: {
          fips: selectedCounty.fips,
          userId: currentUser.id
        }
      }) || { data: null, error: new Error('Supabase not configured') };

      if (error) throw error;

      if (data?.isFirst300) {
        toast.success('First Priority Claimed!', {
          description: `${selectedCounty.county_name}, ${selectedCounty.state} - Forever Free!`
        });
      } else if (data?.requiresPayment) {
        toast.success('Claim Initiated', {
          description: 'Redirecting to payment...'
        });
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        }
      }

      // Immediately update the UI to show the claim
      if (data?.territory) {
        setCounties(prev => {
          const updated = [...prev];
          const index = updated.findIndex(c => c.fips === selectedCounty.fips);
          if (index >= 0) {
            updated[index] = {
              ...updated[index],
              owner_id: currentUser.id,
              priority_status: data.isFirst300 ? 'first_priority' : 'second_priority',
              claimed_at: new Date().toISOString()
            };
          }
          return updated;
        });
      }

      setShowClaimDialog(false);
      setSelectedCounty(null);
      
      // Reload counties to ensure sync with database
      if (supabase) {
        try {
          const { data: updated } = await supabase
            .from('territories')
            .select('*')
            .order('county_name');
          if (updated) {
            setCounties(updated);
            setFilteredCounties(updated);
          }
        } catch (err) {
          console.warn('Failed to reload counties:', err);
        }
      }
    } catch (error: any) {
      toast.error('Claim Failed', {
        description: error.message || 'Please try again'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading territories...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ color: 'var(--card-foreground)' }}>
            Claim Your Territory
          </h1>
          <p className="text-lg md:text-xl" style={{ color: 'var(--muted-foreground)' }}>
            Browse and claim exclusive service territories by county
          </p>
          {counties.filter(c => c.state === 'TX').length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 inline-block"
            >
              <Badge className="bg-green-500 text-white px-4 py-2 text-sm font-semibold">
                🎯 Texas Pilot: {counties.filter(c => c.state === 'TX').length} Counties Available
              </Badge>
            </motion.div>
          )}
        </div>

        {/* Enhanced Stats Dashboard */}
        {counties.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Total Counties</span>
                <MapTrifold className="w-4 h-4 text-primary" />
              </div>
              <p className="text-2xl font-bold">{counties.length}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {counties.filter(c => c.state === 'TX').length} in Texas
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Available</span>
                <CheckCircle className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-2xl font-bold text-green-500">
                {counties.filter(c => c.priority_status === 'available').length}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round((counties.filter(c => c.priority_status === 'available').length / counties.length) * 100)}% available
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Total Population</span>
                <Users className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-2xl font-bold">
                {(counties.reduce((sum, c) => sum + c.population, 0) / 1000000).toFixed(1)}M
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Across all territories
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Market Potential</span>
                <TrendUp className="w-4 h-4 text-purple-500" />
              </div>
              <p className="text-2xl font-bold">
                ${(enhancedCounties.reduce((sum, c) => sum + (c.market_potential || 0), 0) / 1000000000).toFixed(1)}B
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Combined value
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Avg Demand Score</span>
                <Target className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-2xl font-bold">
                {Math.round(enhancedCounties.reduce((sum, c) => sum + (c.job_demand_score || 0), 0) / enhancedCounties.length)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Out of 10
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Claimed</span>
                <Lock className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-2xl font-bold text-red-500">
                {counties.filter(c => c.priority_status !== 'available').length}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Territories taken
              </p>
            </Card>
          </div>
        )}

        {/* Enhanced Filter and Search Bar */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search counties by name, state, or FIPS code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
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
                  {US_STATES.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Sort:</span>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                <SelectTrigger className="w-[140px]">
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
            <div className="flex items-center gap-2">
              <Button
                variant={comparisonMode ? "default" : "outline"}
                size="sm"
                onClick={() => setComparisonMode(!comparisonMode)}
              >
                <Eye className="w-4 h-4 mr-2" />
                Compare
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Type:</span>
            <div className="flex gap-2">
              <PushableButton
                onClick={() => setSelectedRurality('all')}
                color={selectedRurality === 'all' ? '#008bf8' : '#f3f4f6'}
                textColor={selectedRurality === 'all' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                All
              </PushableButton>
              <PushableButton
                onClick={() => setSelectedRurality('rural')}
                color={selectedRurality === 'rural' ? '#008bf8' : '#f3f4f6'}
                textColor={selectedRurality === 'rural' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                Rural
              </PushableButton>
              <PushableButton
                onClick={() => setSelectedRurality('small')}
                color={selectedRurality === 'small' ? '#008bf8' : '#f3f4f6'}
                textColor={selectedRurality === 'small' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                Small
              </PushableButton>
              <PushableButton
                onClick={() => setSelectedRurality('medium')}
                color={selectedRurality === 'medium' ? '#008bf8' : '#f3f4f6'}
                textColor={selectedRurality === 'medium' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                Medium
              </PushableButton>
              <PushableButton
                onClick={() => setSelectedRurality('metro')}
                color={selectedRurality === 'metro' ? '#008bf8' : '#f3f4f6'}
                textColor={selectedRurality === 'metro' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                size="sm"
                className="button-interactive"
              >
                Metro
              </PushableButton>
            </div>
          </div>
        </Card>

        <div className="mb-4 text-center">
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Showing {filteredCounties.length} of {counties.length} counties
          </p>
        </div>

        {/* Map/List View */}
        <div className="w-full">
            <div className="mb-4 flex items-center justify-center">
              <div className="flex gap-2">
                <PushableButton
                  onClick={() => setView('map')}
                  color={view === 'map' ? '#1a56db' : '#f3f4f6'}
                  size="sm"
                  className="button-interactive"
                >
                  <MapTrifold className="w-4 h-4 mr-2" />
                  Map
                </PushableButton>
                <PushableButton
                  onClick={() => setView('list')}
                  color={view === 'list' ? '#1a56db' : '#f3f4f6'}
                  size="sm"
                  className="button-interactive"
                >
                  <ListBullets className="w-4 h-4 mr-2" />
                  List
                </PushableButton>
              </div>
            </div>

            {view === 'map' ? (
              <Card style={{
                backdropFilter: 'blur(12px)',
                backgroundColor: 'var(--card)',
                border: '1px solid rgba(226, 232, 240, 0.3)',
                boxShadow: '0 4px 30px rgba(0,0,0,0.05)',
                borderRadius: '12px',
                height: '600px',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <style>{`
                  .territory-map-container {
                    height: 600px !important;
                    width: 100% !important;
                    min-height: 600px !important;
                    position: relative !important;
                  }
                  .territory-map-container .leaflet-container {
                    height: 100% !important;
                    width: 100% !important;
                    min-height: 600px !important;
                    position: relative !important;
                    z-index: 1 !important;
                  }
                  .territory-map-container .leaflet-tile-container img {
                    max-width: none !important;
                  }
                  .territory-map-container .leaflet-pane {
                    z-index: 400 !important;
                  }
                  .territory-map-container .leaflet-top,
                  .territory-map-container .leaflet-bottom {
                    z-index: 1000 !important;
                  }
                  .territory-map-container .leaflet-control-container {
                    z-index: 1000 !important;
                  }
                `}</style>
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading map...</p>
                    </div>
                  </div>
                ) : (
                  <div className="territory-map-container w-full h-full">
                    <MapContainer
                      key={`territory-map-${selectedState || 'all'}-${view}`}
                      center={[39.8283, -98.5795]}
                      zoom={4}
                      style={{ height: '100%', width: '100%', borderRadius: '12px' }}
                      zoomControl={true}
                      scrollWheelZoom={true}
                      whenReady={(map) => {
                        // Map is ready - force invalidateSize to ensure proper rendering
                        setTimeout(() => {
                          map.target.invalidateSize();
                        }, 100);
                        console.log('Territory map ready');
                      }}
                    >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    maxZoom={19}
                    maxNativeZoom={19}
                    errorTileUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Crect fill='%23f3f4f6' width='256' height='256'/%3E%3Ctext fill='%236b7280' font-family='sans-serif' font-size='14' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EMap loading...%3C/text%3E%3C/svg%3E"
                    tileSize={256}
                    zoomOffset={0}
                  />
                  <MapZoom state={selectedState} />
                  {/* Render county boundaries if available */}
                  {countyBoundaries && filteredCounties.map(county => {
                    const color = getCountyColor(county);
                    // Find matching feature in GeoJSON by FIPS
                    const feature = countyBoundaries.features?.find((f: any) => f.id === county.fips);
                    
                    if (feature) {
                      return (
                        <GeoJSON
                          key={county.fips}
                          data={feature}
                          style={{
                            fillColor: color,
                            fillOpacity: 0.6,
                            color: color,
                            weight: 1,
                            opacity: 0.8
                          }}
                          eventHandlers={{
                            click: () => handleCountyClick(county),
                            mouseover: (e) => {
                              const layer = e.target;
                              layer.setStyle({
                                fillOpacity: 0.8,
                                weight: 2
                              });
                            },
                            mouseout: (e) => {
                              const layer = e.target;
                              layer.setStyle({
                                fillOpacity: 0.6,
                                weight: 1
                              });
                            }
                          }}
                        >
                          <Popup>
                            <div>
                              <strong>{county.county_name}, {county.state}</strong><br />
                              FIPS: {county.fips}<br />
                              Population: {county.population.toLocaleString()}<br />
                              Rurality: {county.rurality}<br />
                              {county.priority_status === 'available' ? (
                                <span style={{ color: '#10b981' }}>Available</span>
                              ) : (
                                <span style={{ color: '#ef4444' }}>Claimed</span>
                              )}
                            </div>
                          </Popup>
                        </GeoJSON>
                      );
                    }
                    return null;
                  })}
                  {/* Fallback: Show markers if GeoJSON not available */}
                  {!countyBoundaries && filteredCounties.map(county => {
                    const color = getCountyColor(county);
                    // Use approximate center coordinates (simplified - in production, use actual county centroids)
                    const lat = 39.8283 + (Math.random() - 0.5) * 20;
                    const lng = -98.5795 + (Math.random() - 0.5) * 30;
                    
                    return (
                      <CircleMarker
                        key={county.fips}
                        center={[lat, lng]}
                        radius={8}
                        pathOptions={{
                          fillColor: color,
                          fillOpacity: 0.7,
                          color: color,
                          weight: 2
                        }}
                        eventHandlers={{
                          click: () => handleCountyClick(county)
                        }}
                      >
                        <Popup>
                          <div>
                            <strong>{county.county_name}, {county.state}</strong><br />
                            FIPS: {county.fips}<br />
                            Population: {county.population.toLocaleString()}<br />
                            Rurality: {county.rurality}
                          </div>
                        </Popup>
                      </CircleMarker>
                    );
                  })}
                    </MapContainer>
                  </div>
                )}
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredCounties.map(county => {
                  const pricing = getPricing(county);
                  const isAvailable = county.priority_status === 'available';
                  const isOwned = county.owner_id === currentUser?.id;
                  const enhanced = enhancedCounties.find(c => c.id === county.id) || county;
                  const marketPotential = enhanced.market_potential || 0;
                  const demandScore = enhanced.job_demand_score || 0;
                  const competition = enhanced.competition_level || 'medium';

                  return (
                    <Card
                      key={county.id}
                      onClick={() => handleCountyClick(county)}
                      className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-primary/50"
                      style={{
                        backdropFilter: 'blur(12px)',
                        backgroundColor: 'var(--card)',
                        border: isOwned ? '2px solid #1a56db' : '1px solid rgba(226, 232, 240, 0.3)',
                        boxShadow: '0 4px 30px rgba(0,0,0,0.05)',
                        borderRadius: '12px'
                      }}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-bold text-xl" style={{ color: '#1a1a1a' }}>
                                {county.county_name}, {county.state}
                              </h3>
                              {isOwned && (
                                <Badge className="bg-blue-500 text-white">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Your Territory
                                </Badge>
                              )}
                              {!isAvailable && !isOwned && (
                                <Badge className="bg-red-500 text-white">
                                  <Lock className="w-3 h-3 mr-1" />
                                  Claimed
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm mb-3" style={{ color: '#6b7280' }}>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                FIPS: {county.fips}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {county.population.toLocaleString()} people
                              </span>
                              <Badge variant="outline" className="capitalize">
                                {county.rurality}
                              </Badge>
                              <Badge variant={competition === 'low' ? 'default' : competition === 'medium' ? 'secondary' : 'destructive'}>
                                Competition: {competition}
                              </Badge>
                            </div>
                            
                            {/* Enhanced Analytics Row */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                                <div className="text-xs text-muted-foreground mb-1">Market Potential</div>
                                <div className="font-bold text-sm">
                                  ${(marketPotential / 1000000).toFixed(1)}M
                                </div>
                              </div>
                              <div className="p-2 rounded-lg bg-green-50 dark:bg-green-950/20">
                                <div className="text-xs text-muted-foreground mb-1">Demand Score</div>
                                <div className="font-bold text-sm flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                  {demandScore}/10
                                </div>
                              </div>
                              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/20">
                                <div className="text-xs text-muted-foreground mb-1">Projected Jobs</div>
                                <div className="font-bold text-sm">
                                  ${(county.projected_job_output / 1000000).toFixed(1)}M/yr
                                </div>
                              </div>
                              <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                                <div className="text-xs text-muted-foreground mb-1">Growth Rate</div>
                                <div className="font-bold text-sm flex items-center gap-1">
                                  <TrendUp className="w-3 h-3" />
                                  {enhanced.growth_rate?.toFixed(1) || '0.0'}%
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right ml-4">
                            <div className="mb-2">
                              <div className="text-xs text-muted-foreground mb-1">One-time</div>
                              <div className="text-2xl font-bold" style={{ color: '#1a1a1a' }}>
                                ${pricing.initial.toLocaleString()}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground mb-1">Monthly</div>
                              <div className="text-lg font-semibold" style={{ color: '#6b7280' }}>
                                ${pricing.monthly}/mo
                              </div>
                            </div>
                            {isAvailable && (
                              <Button className="mt-3 w-full" size="sm">
                                Claim Now
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      {/* Claim Dialog */}
      <Dialog open={showClaimDialog} onOpenChange={setShowClaimDialog}>
        <DialogContent style={{
          backdropFilter: 'blur(12px)',
          backgroundColor: 'var(--card)',
          border: '1px solid rgba(226, 232, 240, 0.3)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
        }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#1a1a1a' }}>
              Claim {selectedCounty?.county_name}, {selectedCounty?.state}
            </DialogTitle>
            <DialogDescription style={{ color: '#6b7280' }}>
              Review territory details and pricing
            </DialogDescription>
          </DialogHeader>

          {selectedCounty && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm" style={{ color: '#6b7280' }}>Population</div>
                  <div className="font-semibold" style={{ color: '#1a1a1a' }}>
                    {selectedCounty.population.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm" style={{ color: '#6b7280' }}>Rurality</div>
                  <div className="font-semibold" style={{ color: '#1a1a1a' }}>
                    {selectedCounty.rurality}
                  </div>
                </div>
                <div>
                  <div className="text-sm" style={{ color: '#6b7280' }}>Projected Jobs</div>
                  <div className="font-semibold" style={{ color: '#1a1a1a' }}>
                    ${selectedCounty.projected_job_output.toLocaleString()}/yr
                  </div>
                </div>
                <div>
                  <div className="text-sm" style={{ color: '#6b7280' }}>FIPS Code</div>
                  <div className="font-semibold" style={{ color: '#1a1a1a' }}>
                    {selectedCounty.fips}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg" style={{
                backgroundColor: 'rgba(26, 86, 219, 0.1)',
                border: '1px solid rgba(26, 86, 219, 0.2)'
              }}>
                <div className="text-sm font-semibold mb-2" style={{ color: '#1a56db' }}>Pricing</div>
                <div className="text-2xl font-bold" style={{ color: '#1a1a1a' }}>
                  ${getPricing(selectedCounty).initial.toLocaleString()} one-time
                </div>
                <div className="text-lg" style={{ color: '#6b7280' }}>
                  + ${getPricing(selectedCounty).monthly}/month
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <PushableButton
              onClick={() => setShowClaimDialog(false)}
              color="#f3f4f6"
              size="sm"
            >
              Cancel
            </PushableButton>
            <PushableButton
              onClick={handleClaim}
              color="#1a56db"
              size="sm"
            >
              Claim Territory
            </PushableButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

