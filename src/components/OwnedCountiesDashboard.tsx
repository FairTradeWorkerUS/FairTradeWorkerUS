import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  MapTrifold, 
  CurrencyDollar, 
  Users, 
  TrendUp, 
  Calendar,
  CheckCircle,
  Clock,
  ChartBar
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapContainer, TileLayer, GeoJSON, Popup } from 'react-leaflet';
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
  subscription_active: boolean;
}

interface OwnedCountiesDashboardProps {
  user: User;
}

export function OwnedCountiesDashboard({ user }: OwnedCountiesDashboardProps) {
  const [ownedCounties, setOwnedCounties] = useState<County[]>([]);
  const [loading, setLoading] = useState(true);
  const [countyBoundaries, setCountyBoundaries] = useState<any>(null);
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);

  // Load owned counties
  useEffect(() => {
    const loadOwnedCounties = async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('territories')
          .select('*')
          .eq('owner_id', user.id)
          .order('claimed_at', { ascending: false });

        if (error) throw error;
        setOwnedCounties(data || []);
      } catch (error) {
        console.error('Failed to load owned counties:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOwnedCounties();

    // Subscribe to realtime updates
    if (supabase) {
      const channel = supabase
        .channel('owned-counties-changes')
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'territories',
            filter: `owner_id=eq.${user.id}`
          },
          (payload) => {
            if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
              setOwnedCounties(prev => {
                const updated = [...prev];
                const index = updated.findIndex(c => c.id === payload.new.id);
                if (index >= 0) {
                  updated[index] = payload.new as County;
                } else {
                  updated.push(payload.new as County);
                }
                return updated;
              });
            } else if (payload.eventType === 'DELETE') {
              setOwnedCounties(prev => prev.filter(c => c.id !== payload.old.id));
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user.id]);

  // Load county boundaries
  useEffect(() => {
    const loadBoundaries = async () => {
      try {
        const response = await fetch('https://raw.githubusercontent.com/plotly/datasets/master/geojson-counties-fips.json');
        if (response.ok) {
          const data = await response.json();
          setCountyBoundaries(data);
        }
      } catch (error) {
        console.warn('Failed to load county boundaries:', error);
      }
    };
    loadBoundaries();
  }, []);

  // Calculate metrics
  const totalPopulation = ownedCounties.reduce((sum, c) => sum + c.population, 0);
  const totalProjectedJobs = ownedCounties.reduce((sum, c) => sum + c.projected_job_output, 0);
  const totalCounties = ownedCounties.length;
  const firstPriorityCount = ownedCounties.filter(c => c.priority_status === 'first_priority').length;
  const activeSubscriptions = ownedCounties.filter(c => c.subscription_active).length;

  const getPricing = (county: County) => {
    const pricing = {
      rural: { initial: 2500, monthly: 99 },
      small: { initial: 5000, monthly: 199 },
      medium: { initial: 10000, monthly: 399 },
      metro: { initial: 25000, monthly: 799 }
    };
    return pricing[county.rurality];
  };

  const totalMonthlyCost = ownedCounties.reduce((sum, c) => {
    if (c.subscription_active) {
      return sum + getPricing(c).monthly;
    }
    return sum;
  }, 0);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-lg">Loading your territories...</div>
        </CardContent>
      </Card>
    );
  }

  if (ownedCounties.length === 0) {
    return (
      <Card style={{
        backdropFilter: 'blur(12px)',
        backgroundColor: 'rgba(248, 250, 252, 0.72)',
        border: '1px solid rgba(226, 232, 240, 0.3)',
        boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
      }}>
        <CardContent className="p-8 text-center">
          <MapTrifold className="w-16 h-16 mx-auto mb-4" style={{ color: '#9ca3af' }} />
          <h3 className="text-xl font-semibold mb-2" style={{ color: '#1a1a1a' }}>No Territories Claimed</h3>
          <p className="text-muted-foreground mb-4">
            Claim your first county territory to start receiving exclusive leads in your area.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card style={{
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(248, 250, 252, 0.72)',
          border: '1px solid rgba(226, 232, 240, 0.3)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
        }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#6b7280' }}>Total Counties</p>
                <p className="text-2xl font-bold mt-1" style={{ color: '#1a1a1a' }}>{totalCounties}</p>
              </div>
              <MapTrifold className="w-8 h-8" style={{ color: '#1a56db' }} />
            </div>
          </CardContent>
        </Card>

        <Card style={{
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(248, 250, 252, 0.72)',
          border: '1px solid rgba(226, 232, 240, 0.3)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
        }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#6b7280' }}>Total Population</p>
                <p className="text-2xl font-bold mt-1" style={{ color: '#1a1a1a' }}>
                  {(totalPopulation / 1000000).toFixed(2)}M
                </p>
              </div>
              <Users className="w-8 h-8" style={{ color: '#1a56db' }} />
            </div>
          </CardContent>
        </Card>

        <Card style={{
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(248, 250, 252, 0.72)',
          border: '1px solid rgba(226, 232, 240, 0.3)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
        }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#6b7280' }}>Projected Jobs/Year</p>
                <p className="text-2xl font-bold mt-1" style={{ color: '#1a1a1a' }}>
                  ${(totalProjectedJobs / 1000000).toFixed(1)}M
                </p>
              </div>
              <TrendUp className="w-8 h-8" style={{ color: '#1a56db' }} />
            </div>
          </CardContent>
        </Card>

        <Card style={{
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(248, 250, 252, 0.72)',
          border: '1px solid rgba(226, 232, 240, 0.3)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
        }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#6b7280' }}>Monthly Cost</p>
                <p className="text-2xl font-bold mt-1" style={{ color: '#1a1a1a' }}>
                  ${totalMonthlyCost.toLocaleString()}
                </p>
              </div>
              <CurrencyDollar className="w-8 h-8" style={{ color: '#1a56db' }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Counties List and Map */}
      <Tabs defaultValue="list" className="w-full">
        <TabsList style={{
          backgroundColor: 'rgba(248, 250, 252, 0.72)',
          border: '1px solid rgba(226, 232, 240, 0.3)'
        }}>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="map">Map View</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {ownedCounties.map(county => {
            const pricing = getPricing(county);
            const claimedDate = county.claimed_at ? new Date(county.claimed_at) : null;

            return (
              <Card
                key={county.id}
                style={{
                  backdropFilter: 'blur(12px)',
                  backgroundColor: 'rgba(248, 250, 252, 0.72)',
                  border: '1px solid rgba(226, 232, 240, 0.3)',
                  boxShadow: '0 4px 30px rgba(0,0,0,0.05)',
                  borderRadius: '12px'
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold" style={{ color: '#1a1a1a' }}>
                          {county.county_name}, {county.state}
                        </h3>
                        <Badge style={{
                          backgroundColor: county.priority_status === 'first_priority' ? '#10b981' : '#f59e0b',
                          color: 'white'
                        }}>
                          {county.priority_status === 'first_priority' ? 'First Priority' : 'Second Priority'}
                        </Badge>
                        {county.subscription_active && (
                          <Badge style={{ backgroundColor: '#1a56db', color: 'white' }}>
                            Active
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        <div>
                          <p className="text-sm" style={{ color: '#6b7280' }}>FIPS</p>
                          <p className="font-semibold" style={{ color: '#1a1a1a' }}>{county.fips}</p>
                        </div>
                        <div>
                          <p className="text-sm" style={{ color: '#6b7280' }}>Population</p>
                          <p className="font-semibold" style={{ color: '#1a1a1a' }}>
                            {county.population.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm" style={{ color: '#6b7280' }}>Rurality</p>
                          <p className="font-semibold capitalize" style={{ color: '#1a1a1a' }}>
                            {county.rurality}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm" style={{ color: '#6b7280' }}>Projected Jobs</p>
                          <p className="font-semibold" style={{ color: '#1a1a1a' }}>
                            ${(county.projected_job_output / 1000000).toFixed(2)}M/yr
                          </p>
                        </div>
                      </div>
                      {claimedDate && (
                        <div className="mt-4 flex items-center gap-2 text-sm" style={{ color: '#6b7280' }}>
                          <Calendar className="w-4 h-4" />
                          <span>Claimed {claimedDate.toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                    <div className="ml-6 text-right">
                      <div className="text-sm" style={{ color: '#6b7280' }}>Monthly Fee</div>
                      <div className="text-2xl font-bold" style={{ color: '#1a1a1a' }}>
                        ${pricing.monthly}
                      </div>
                      <div className="text-sm" style={{ color: '#6b7280' }}>per month</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="map">
          <Card style={{
            backdropFilter: 'blur(12px)',
            backgroundColor: 'rgba(248, 250, 252, 0.72)',
            border: '1px solid rgba(226, 232, 240, 0.3)',
            boxShadow: '0 4px 30px rgba(0,0,0,0.05)',
            height: '600px'
          }}>
            <MapContainer
              center={[39.8283, -98.5795]}
              zoom={4}
              style={{ height: '100%', width: '100%', borderRadius: '12px' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {countyBoundaries && ownedCounties.map(county => {
                const feature = countyBoundaries.features?.find((f: any) => f.id === county.fips);
                
                if (feature) {
                  return (
                    <GeoJSON
                      key={county.fips}
                      data={feature}
                      style={{
                        fillColor: '#1a56db',
                        fillOpacity: 0.6,
                        color: '#1a56db',
                        weight: 2,
                        opacity: 0.8
                      }}
                      eventHandlers={{
                        click: () => setSelectedCounty(county),
                        mouseover: (e) => {
                          const layer = e.target;
                          layer.setStyle({
                            fillOpacity: 0.8,
                            weight: 3
                          });
                        },
                        mouseout: (e) => {
                          const layer = e.target;
                          layer.setStyle({
                            fillOpacity: 0.6,
                            weight: 2
                          });
                        }
                      }}
                    >
                      <Popup>
                        <div>
                          <strong>{county.county_name}, {county.state}</strong><br />
                          Population: {county.population.toLocaleString()}<br />
                          Rurality: {county.rurality}<br />
                          Projected Jobs: ${(county.projected_job_output / 1000000).toFixed(2)}M/yr
                        </div>
                      </Popup>
                    </GeoJSON>
                  );
                }
                return null;
              })}
            </MapContainer>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

