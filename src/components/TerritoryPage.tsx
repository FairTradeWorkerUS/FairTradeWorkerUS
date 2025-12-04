import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';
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
  MapPin
} from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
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
  const [isDark, setIsDark] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  // Dark mode detection
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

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

  // Apply filters
  useEffect(() => {
    let filtered = [...counties];

    if (selectedState !== 'all') {
      filtered = filtered.filter(c => c.state === selectedState);
    }

    if (selectedRurality !== 'all') {
      filtered = filtered.filter(c => c.rurality === selectedRurality);
    }

    setFilteredCounties(filtered);
  }, [counties, selectedState, selectedRurality]);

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

        {/* Simple Filter Buttons */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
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
        </div>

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
                height: '600px'
              }}>
                <MapContainer
                  center={[39.8283, -98.5795]}
                  zoom={4}
                  style={{ height: '100%', width: '100%', borderRadius: '12px' }}
                  ref={mapRef}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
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
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredCounties.map(county => {
                  const pricing = getPricing(county);
                  const isAvailable = county.priority_status === 'available';
                  const isOwned = county.owner_id === currentUser?.id;

                  return (
                    <Card
                      key={county.id}
                      onClick={() => handleCountyClick(county)}
                      className="cursor-pointer hover:shadow-lg transition-all"
                      style={{
                        backdropFilter: 'blur(12px)',
                        backgroundColor: 'var(--card)',
                        border: '1px solid rgba(226, 232, 240, 0.3)',
                        boxShadow: '0 4px 30px rgba(0,0,0,0.05)',
                        borderRadius: '12px'
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-lg" style={{ color: '#1a1a1a' }}>
                              {county.county_name}, {county.state}
                            </h3>
                            <div className="flex items-center gap-4 mt-2 text-sm" style={{ color: '#6b7280' }}>
                              <span>FIPS: {county.fips}</span>
                              <span>Pop: {county.population.toLocaleString()}</span>
                              <Badge style={{
                                backgroundColor: isAvailable ? '#10b981' : '#ef4444',
                                color: 'white'
                              }}>
                                {county.rurality}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold" style={{ color: '#1a1a1a' }}>
                              ${pricing.initial.toLocaleString()}
                            </div>
                            <div className="text-sm" style={{ color: '#6b7280' }}>
                              + ${pricing.monthly}/mo
                            </div>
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

