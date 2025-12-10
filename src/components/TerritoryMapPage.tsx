import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useKV } from '@/hooks/useKV';
import { 
  MapTrifold, 
  ListBullets, 
  MagnifyingGlass,
  CheckCircle,
  Lock,
  TrendUp,
  Users,
  CurrencyDollar,
  Star,
  Buildings,
  Plus,
  X,
  Warning,
  Target,
  Calculator,
  Trophy,
  Info
} from '@phosphor-icons/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { US_STATES, type StateData } from '@/lib/us-states-data';
import { territoryZips, type TerritoryZip } from '@/lib/territory-data';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { validateTerritoryClaim, recordTerritoryOwnership, getOwnedTerritories, type EntityType } from '@/lib/territory-validation';
import { getTerritoryPricing, processTerritoryClaim } from '@/lib/territory-pricing';
import { getFirst300Count, isFirst300Complete } from '@/lib/first300';
import { First300Counter } from '@/components/First300Counter';
import { RealTimeTerritoryMap } from '@/components/RealTimeTerritoryMap';
import { dataStore } from '@/lib/store';
import type { User } from '@/lib/types';

// Fix for default marker icons in Leaflet with Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface TerritoryLeafletMapProps {
  territories: Array<TerritoryZip & { status: string }>;
  selectedTerritory: TerritoryZip | null;
  onTerritoryClick: (territory: TerritoryZip) => void;
  selectedState: StateData | null;
}

function MapBoundsFitter({ territories, selectedState }: { territories: Array<TerritoryZip & { status: string }>, selectedState: StateData | null }) {
  const map = useMap();
  
  useEffect(() => {
    // Force map to invalidate size multiple times to ensure it renders
    const timers: NodeJS.Timeout[] = [];
    
    // Multiple initialization attempts
    [50, 150, 300, 500].forEach((delay, index) => {
      const timer = setTimeout(() => {
        try {
          map.invalidateSize();
          
          if (index === 3) { // Final attempt - set bounds
            const validTerritories = territories.filter(t => t.latitude && t.longitude);
            if (validTerritories.length > 0) {
              const points = validTerritories.map(t => [t.latitude, t.longitude] as [number, number]);
              const bounds = L.latLngBounds(points);
              
              // If a state is selected, zoom in more and center on state
              if (selectedState) {
                map.setView([selectedState.coordinates.lat, selectedState.coordinates.lng], 7);
                map.fitBounds(bounds, { padding: [50, 50], maxZoom: 7 });
              } else {
                map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 });
              }
            } else {
              // Default to center of USA
              map.setView([39.8283, -98.5795], 4);
            }
          }
        } catch (error) {
          console.error('Map initialization error:', error);
        }
      }, delay);
      timers.push(timer);
    });
    
    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [map, territories, selectedState]);
  
  return null;
}

function TerritoryLeafletMap({ territories, selectedTerritory, onTerritoryClick, selectedState }: TerritoryLeafletMapProps) {
  const mapKey = `map-${selectedState?.abbreviation || 'all'}-${territories.length}`;
  
  // Create custom territory marker icon
  const createTerritoryIcon = (territory: TerritoryZip & { status: string }, isSelected: boolean) => {
    let color: string;
    let iconText: string;
    
    if (territory.status === 'claimed') {
      color = '#ef4444'; // red
      iconText = '🔒';
    } else if (territory.status === 'available') {
      color = '#22c55e'; // green
      iconText = '✓';
    } else {
      color = '#6b7280'; // gray
      iconText = '○';
    }
    
    const size = isSelected ? 32 : 24;
    
    return L.divIcon({
      html: `
        <div style="
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          background: ${color};
          border: 3px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: ${size * 0.6}px;
          color: white;
          font-weight: bold;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          ${isSelected ? 'transform: scale(1.3); border-color: #3b82f6;' : ''}
          transition: transform 0.2s;
          cursor: pointer;
        ">${iconText}</div>
      `,
      className: 'territory-marker',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  };

  const validTerritories = territories.filter(t => t.latitude && t.longitude);

  return (
    <Card className="overflow-hidden border-2">
      <div 
        id="territory-map-container"
        className="relative w-full" 
        style={{ height: '600px', minHeight: '600px', position: 'relative', backgroundColor: '#f3f4f6' }}
      >
        <style>{`
          #territory-map-container .leaflet-container {
            height: 600px !important;
            width: 100% !important;
            min-height: 600px !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
          }
          #territory-map-container .leaflet-tile-container img {
            max-width: none !important;
          }
          #territory-map-container .leaflet-pane {
            z-index: 400 !important;
          }
          #territory-map-container .leaflet-top,
          #territory-map-container .leaflet-bottom {
            z-index: 1000 !important;
          }
          #territory-map-container .leaflet-map-pane {
            z-index: 400 !important;
          }
        `}</style>
        <MapContainer
          key={mapKey}
          center={selectedState?.coordinates ? [selectedState.coordinates.lat, selectedState.coordinates.lng] : [39.8283, -98.5795]}
          zoom={selectedState ? 6 : 4}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
          scrollWheelZoom={false}
          className="z-10"
        >
          <MapBoundsFitter territories={territories} selectedState={selectedState} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* County Boundaries - Circles representing territory areas */}
          {validTerritories.map(territory => {
            const isSelected = selectedTerritory?.zip === territory.zip;
            
            // Calculate radius based on population (larger population = larger area)
            // Typical zip code radius: 3-10 miles, convert to meters
            const radiusMeters = Math.max(3000, Math.min(16000, territory.population / 10));
            
            let fillColor: string;
            let borderColor: string;
            
            if (territory.status === 'claimed') {
              fillColor = 'rgba(239, 68, 68, 0.3)'; // red
              borderColor = '#ef4444';
            } else if (territory.status === 'available') {
              fillColor = 'rgba(34, 197, 94, 0.25)'; // green
              borderColor = '#22c55e';
            } else {
              fillColor = 'rgba(107, 114, 128, 0.2)'; // gray
              borderColor = '#6b7280';
            }
            
            return (
              <Circle
                key={`circle-${territory.zip}`}
                center={[territory.latitude, territory.longitude]}
                radius={radiusMeters}
                pathOptions={{
                  fillColor,
                  color: borderColor,
                  fillOpacity: isSelected ? 0.4 : 0.25,
                  weight: isSelected ? 3 : 2,
                  opacity: isSelected ? 0.8 : 0.6,
                }}
                eventHandlers={{
                  click: () => onTerritoryClick(territory),
                }}
              />
            );
          })}
          
          {/* Territory Markers - on top of boundaries */}
          {validTerritories.map(territory => {
            const isSelected = selectedTerritory?.zip === territory.zip;
            
            return (
              <Marker
                key={`marker-${territory.zip}`}
                position={[territory.latitude, territory.longitude]}
                icon={createTerritoryIcon(territory, isSelected)}
                eventHandlers={{
                  click: () => onTerritoryClick(territory),
                }}
              >
                <Popup>
                  <div className="p-2 min-w-[200px]">
                    <h3 className="font-bold text-lg">{territory.city}, {territory.state}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{territory.zip} • {territory.county} County</p>
                    <div className="space-y-1 mb-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Population:</span>
                        <span className="font-semibold">{(territory.population / 1000).toFixed(1)}K</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Median Income:</span>
                        <span className="font-semibold">${(territory.medianIncome / 1000).toFixed(0)}K</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-semibold text-primary">FIPS-based</span>
                      </div>
                    </div>
                    <Badge 
                      variant={territory.status === 'available' ? 'default' : 'secondary'}
                      className={`w-full justify-center ${
                        territory.status === 'available' 
                          ? 'bg-green-600 hover:bg-green-700' 
                          : territory.status === 'claimed'
                          ? 'bg-red-600 hover:bg-red-700'
                          : ''
                      }`}
                    >
                      {territory.status === 'available' ? (
                        <CheckCircle className="w-3 h-3 mr-1" weight="fill" />
                      ) : (
                        <Lock className="w-3 h-3 mr-1" weight="fill" />
                      )}
                      {territory.status === 'available' ? 'Available' : territory.status === 'claimed' ? 'Claimed' : 'Unavailable'}
                    </Badge>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-sm rounded-lg p-4 shadow-lg border max-w-[200px]">
          <p className="text-xs font-semibold mb-3">County Territories</p>
          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="w-4 h-4 rounded-full bg-green-600 border-2 border-white" />
                <div className="w-6 h-6 rounded-full border-2 border-green-600 -mt-2 -ml-1 opacity-30" />
              </div>
              <div>
                <span className="font-medium">Available</span>
                <p className="text-[10px] text-muted-foreground">Click to claim</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="w-4 h-4 rounded-full bg-red-600 border-2 border-white" />
                <div className="w-6 h-6 rounded-full border-2 border-red-600 -mt-2 -ml-1 opacity-30" />
              </div>
              <div>
                <span className="font-medium">Claimed</span>
                <p className="text-[10px] text-muted-foreground">First Priority taken</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                <div className="w-4 h-4 rounded-full bg-gray-500 border-2 border-white" />
                <div className="w-6 h-6 rounded-full border-2 border-gray-500 -mt-2 -ml-1 opacity-30" />
              </div>
              <div>
                <span className="font-medium">Unavailable</span>
                <p className="text-[10px] text-muted-foreground">Not for sale</p>
              </div>
            </div>
            <div className="pt-2 mt-2 border-t text-[10px] text-muted-foreground">
              Circles show approximate county boundaries
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function TerritoryMapPage() {
  const [view, setView] = useState<'map' | 'list'>('map');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<StateData | null>(null);
  const [selectedTerritory, setSelectedTerritory] = useState<TerritoryZip | null>(null);
  const [showClaimDialog, setShowClaimDialog] = useState(false);
  const [claimedTerritories, setClaimedTerritories] = useKV<string[]>('claimed-territories', []);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [entityType, setEntityType] = useState<EntityType>('Individual');
  const [taxId, setTaxId] = useState('');
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);
  const [pricing, setPricing] = useState<{ isFirst300: boolean; initialFee: number; monthlyFee: number; priorityStatus: 'first_priority' | 'second_priority'; description: string } | null>(null);
  const [first300Count, setFirst300Count] = useState<number | null>(null);
  const [expandedTerritory, setExpandedTerritory] = useState<string | null>(null);

  // Load current user and First 300 count
  useEffect(() => {
    dataStore.getCurrentUser().then(setCurrentUser);
    getFirst300Count().then(setFirst300Count);
  }, []);

  const territories = territoryZips.map(t => ({
    ...t,
    status: claimedTerritories?.includes(t.zip) ? 'claimed' : (t.available ? 'available' : 'unavailable')
  }));

  const filteredTerritories = territories.filter(territory => {
    const matchesSearch = 
      territory.zip.includes(searchQuery) ||
      territory.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      territory.county.toLowerCase().includes(searchQuery.toLowerCase()) ||
      territory.state.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesState = !selectedState || territory.state === selectedState.abbreviation;
    
    return matchesSearch && matchesState;
  });

  const handleClaimTerritory = async (territory: TerritoryZip) => {
    if (!currentUser) {
      toast.error('Please log in to claim First Priority');
      return;
    }

    // Block homeowners from claiming territories
    if (currentUser.role === 'homeowner') {
      toast.error('Homeowners cannot claim territories. Territories are only available for contractors and operators.');
      return;
    }

    setSelectedTerritory(territory);
    setShowClaimDialog(true);
    setValidationError(null);
    
    // Pre-fill email from user
    if (currentUser.email) {
      setEmail(currentUser.email);
    }

    // Get pricing for this claim
    try {
      const territoryPricing = await getTerritoryPricing(
        entityType,
        currentUser.email,
        currentUser.id,
        taxId || undefined,
        territory.zip
      );
      setPricing(territoryPricing);
    } catch (error) {
      console.error('Failed to get territory pricing:', error);
    }

    // Check if user already owns a territory
    try {
      const owned = await getOwnedTerritories(
        entityType,
        currentUser.email,
        currentUser.id,
        taxId || undefined
      );
      if (owned.length > 0) {
        setValidationError(`You already have First Priority on ${owned.length} territory/territories. Only one territory per entity is allowed.`);
      }
    } catch (error) {
      console.error('Failed to check owned territories:', error);
    }
  };

  const validateClaim = async () => {
    if (!selectedTerritory || !currentUser) return;

    setValidating(true);
    setValidationError(null);

    try {
      const validation = await validateTerritoryClaim({
        entityType,
        userId: currentUser.id,
        email: email || currentUser.email,
        taxId: taxId || undefined,
        territoryId: selectedTerritory.zip
      }, currentUser.role);

      if (!validation.valid) {
        setValidationError(validation.error || 'Validation failed');
        setValidating(false);
        return;
      }

      // Process claim with First 300 system
      const claimResult = await processTerritoryClaim(
        selectedTerritory.zip,
        entityType,
        email || currentUser.email,
        currentUser.id,
        taxId || undefined
      );

      if (!claimResult.success) {
        setValidationError('Failed to process claim. Please try again.');
        setValidating(false);
        return;
      }

      // Record ownership
      if (validation.entityHash) {
        await recordTerritoryOwnership(validation.entityHash, {
          entityType,
          userId: currentUser.id,
          email: email || currentUser.email,
          taxId: taxId || undefined,
          territoryId: selectedTerritory.zip
        });
      }

      setClaimedTerritories(current => [...(current || []), selectedTerritory.zip]);
      
      if (claimResult.priorityStatus === 'first_priority' && !claimResult.requiresPayment) {
        toast.success('First Priority Claimed!', {
          description: `${selectedTerritory.city}, ${selectedTerritory.state} - First Priority on every lead, forever free!`,
        });
      } else {
        toast.success('First Priority Claimed!', {
          description: `${selectedTerritory.city}, ${selectedTerritory.state} - Payment required to activate First Priority status.`,
        });
      }
      
      setShowClaimDialog(false);
      setSelectedTerritory(null);
      setEntityType('Individual');
      setTaxId('');
      setEmail('');
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Failed to claim territory');
    } finally {
      setValidating(false);
    }
  };

  const handleStateClick = (state: StateData) => {
    const newState = state.abbreviation === selectedState?.abbreviation ? null : state;
    setSelectedState(newState);
    // Scroll to top to see the map when state is selected
    if (newState && view === 'map') {
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
    }
  };

  // Get states with territories for state buttons
  const statesWithTerritories = useMemo(() => {
    const stateMap = new Map<string, { state: StateData; count: number }>();
    territories.forEach(t => {
      const state = US_STATES.find(s => s.abbreviation === t.state);
      if (state) {
        const existing = stateMap.get(t.state);
        if (existing) {
          existing.count++;
        } else {
          stateMap.set(t.state, { state, count: 1 });
        }
      }
    });
    return Array.from(stateMap.values())
      .sort((a, b) => b.count - a.count)
      .map(item => item.state);
  }, [territories]);

  const stats = {
    totalTerritories: territories.length,
    available: territories.filter(t => t.status === 'available').length,
    claimed: territories.filter(t => t.status === 'claimed').length,
    myTerritories: claimedTerritories?.length || 0,
  };

  return (
    <div className="space-y-6">
      {/* First 300 Counter */}
      {first300Count !== null && first300Count > 0 && (
        <div className="mb-6">
          <First300Counter />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">First Priority Territories</h1>
            <p className="text-lg text-muted-foreground">
              Claim First Priority on every lead in your county
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-2 w-full lg:w-auto">
            <Button
              variant={view === 'map' ? 'default' : 'outline'}
              size="lg"
              onClick={() => setView('map')}
            >
              <MapTrifold className="w-5 h-5 mr-2" weight={view === 'map' ? 'fill' : 'regular'} />
              Map View
            </Button>
            <Button
              variant={view === 'list' ? 'default' : 'outline'}
              size="lg"
              onClick={() => setView('list')}
            >
              <ListBullets className="w-5 h-5 mr-2" weight={view === 'list' ? 'fill' : 'regular'} />
              List View
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Territories</p>
                  <p className="text-3xl font-bold">{stats.totalTerritories}</p>
                </div>
                <MapTrifold className="w-10 h-10 text-primary" weight="fill" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Available</p>
                  <p className="text-3xl font-bold text-green-600">{stats.available}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-600" weight="fill" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Claimed</p>
                  <p className="text-3xl font-bold text-amber-600">{stats.claimed}</p>
                </div>
                <Lock className="w-10 h-10 text-amber-600" weight="fill" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">My Territories</p>
                  <p className="text-3xl font-bold text-primary">{stats.myTerritories}</p>
                </div>
                <Buildings className="w-10 h-10 text-primary" weight="fill" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="relative">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search by county, city, or state..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-base"
          />
        </div>

        {selectedState && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Badge variant="secondary" className="text-sm px-4 py-2">
              Filtered: {selectedState.name}
              <Button
                variant="ghost"
                size="sm"
                className="ml-2 h-auto p-0"
                onClick={() => setSelectedState(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </Badge>
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence mode="wait">
        {view === 'map' ? (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <RealTimeTerritoryMap
              currentUser={currentUser}
              onClaimClick={handleClaimTerritory}
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {filteredTerritories.map((territory, index) => {
              const isAvailable = territory.status === 'available';
              const isExpanded = expandedTerritory === territory.zip;
              
              return (
                <motion.div
                  key={territory.zip}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <Card className={`overflow-hidden transition-all hover:shadow-lg ${
                    territory.status === 'claimed' ? 'border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20' : ''
                  }`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        {/* Main Info */}
                        <div className="flex-1">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-2xl font-bold">{territory.city}, {territory.state}</h3>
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
                              </div>
                              <p className="text-sm text-muted-foreground mb-4">
                                {territory.zip} • {territory.county} County
                              </p>

                              {/* Key Metrics Grid */}
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                <div className="flex items-center gap-2">
                                  <Users className="w-5 h-5 text-blue-500" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">Population</p>
                                    <p className="text-lg font-semibold">{(territory.population / 1000).toFixed(1)}K</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <CurrencyDollar className="w-5 h-5 text-green-500" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">Median Income</p>
                                    <p className="text-lg font-semibold">${(territory.medianIncome / 1000).toFixed(0)}K</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Target className="w-5 h-5 text-purple-500" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">Market Potential</p>
                                    <p className="text-lg font-semibold">High</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calculator className="w-5 h-5 text-orange-500" />
                                  <div>
                                    <p className="text-xs text-muted-foreground">Monthly Fee</p>
                                    <p className="text-lg font-semibold">FIPS-based</p>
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
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Housing Units</p>
                                      <p className="font-semibold">{(territory.population * 0.4).toLocaleString()}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Growth Rate</p>
                                      <p className="font-semibold flex items-center gap-1">
                                        <TrendUp className="w-4 h-4 text-green-500" />
                                        2.5%
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-muted-foreground mb-1">Competition</p>
                                      <Badge variant="outline" className="border-amber-500 text-amber-700">
                                        Medium
                                      </Badge>
                                    </div>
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
                            onClick={() => setExpandedTerritory(isExpanded ? null : territory.zip)}
                          >
                            <Info className="w-4 h-4 mr-2" />
                            {isExpanded ? 'Less' : 'More'} Info
                          </Button>
                          {isAvailable && (
                            <Button
                              onClick={() => handleClaimTerritory(territory)}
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
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={showClaimDialog} onOpenChange={setShowClaimDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">Claim First Priority</DialogTitle>
            <DialogDescription className="text-base">
              Review the details before claiming First Priority on this county
            </DialogDescription>
          </DialogHeader>
          
          {selectedTerritory && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Territory</Label>
                <div className="text-lg font-semibold">
                  {selectedTerritory.city}, {selectedTerritory.state} {selectedTerritory.zip}
                </div>
                <p className="text-sm text-muted-foreground">
                  {selectedTerritory.county} County
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">Pricing</Label>
                  {pricing ? (
                    <>
                      <p className="text-2xl font-bold text-primary">
                        {pricing.isFirst300 ? 'FREE' : `$${pricing.initialFee}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {pricing.isFirst300 
                          ? 'First Priority — Forever Free' 
                          : `$${pricing.initialFee} one-time + $${pricing.monthlyFee}/month`}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-primary">
                        {first300Count !== null && first300Count > 0 ? 'FREE' : '$500'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {first300Count !== null && first300Count > 0 
                          ? 'First Priority — Forever Free' 
                          : 'FIPS-based pricing (starting at $79)'}
                      </p>
                    </>
                  )}
                </div>
                
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">Population</Label>
                  <p className="text-2xl font-bold text-green-600">
                    {(selectedTerritory.population / 1000).toFixed(1)}K
                  </p>
                </div>
              </div>

              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">County:</span>
                    <span className="font-semibold">{selectedTerritory.county} County</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Median Income:</span>
                    <span className="font-semibold">
                      ${(selectedTerritory.medianIncome / 1000).toFixed(0)}K
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Timezone:</span>
                    <span className="font-semibold text-primary">
                      {selectedTerritory.timezone.split('/')[1]}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Entity Information */}
              <div className="space-y-4 pt-4 border-t">
                <Label className="text-sm font-semibold">Entity Information</Label>
                <div>
                  <Label htmlFor="entity-type">Entity Type *</Label>
                  <Select value={entityType} onValueChange={(v: EntityType) => {
                    setEntityType(v);
                    if (v === 'Individual') {
                      setTaxId('');
                    }
                    setValidationError(null);
                  }}>
                    <SelectTrigger id="entity-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Individual">Individual</SelectItem>
                      <SelectItem value="LLC">LLC</SelectItem>
                      <SelectItem value="Corporation">Corporation</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Only one territory per Individual/LLC/Corporation
                  </p>
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setValidationError(null);
                    }}
                    placeholder={currentUser?.email || 'your@email.com'}
                  />
                </div>

                {(entityType === 'LLC' || entityType === 'Corporation') && (
                  <div>
                    <Label htmlFor="tax-id">Tax ID (EIN) *</Label>
                    <Input
                      id="tax-id"
                      type="text"
                      value={taxId}
                      onChange={(e) => {
                        // Format EIN (XX-XXXXXXX)
                        const value = e.target.value.replace(/[^\d]/g, '');
                        if (value.length <= 9) {
                          const formatted = value.length > 2 
                            ? `${value.slice(0, 2)}-${value.slice(2)}`
                            : value;
                          setTaxId(formatted);
                        }
                        setValidationError(null);
                      }}
                      placeholder="XX-XXXXXXX"
                      maxLength={10}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Required for {entityType}. Format: XX-XXXXXXX
                    </p>
                  </div>
                )}

                {validationError && (
                  <Alert variant="destructive">
                    <Warning className="w-4 h-4" />
                    <AlertDescription>{validationError}</AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowClaimDialog(false);
              setValidationError(null);
              setEntityType('Individual');
              setTaxId('');
              setEmail('');
            }}>
              Cancel
            </Button>
            <Button 
              onClick={validateClaim}
              disabled={validating || !!validationError}
            >
              <CheckCircle className="w-4 h-4 mr-2" weight="fill" />
              {validating ? 'Validating...' : 'Confirm & Claim'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* State Filter Buttons - Always visible */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 mb-8 space-y-4"
      >
        <Card className="p-4 md:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-1">Browse by State</h3>
              <p className="text-sm text-muted-foreground">Click a state to filter territories</p>
            </div>
            {selectedState && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedState(null)}
              >
                <X className="w-4 h-4 mr-1" />
                Clear Filter
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {statesWithTerritories.length > 0 ? (
              statesWithTerritories.map(state => {
                const stateCount = territories.filter(t => t.state === state.abbreviation).length;
                const availableCount = territories.filter(t => t.state === state.abbreviation && t.status === 'available').length;
                const isSelected = selectedState?.abbreviation === state.abbreviation;
                
                return (
                  <Button
                    key={state.abbreviation}
                    variant={isSelected ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleStateClick(state)}
                    className={isSelected ? 'bg-primary text-primary-foreground' : ''}
                  >
                    {state.name}
                    <Badge 
                      variant={isSelected ? 'secondary' : availableCount > 0 ? 'default' : 'outline'} 
                      className="ml-2 text-xs"
                    >
                      {availableCount > 0 ? `${availableCount}` : stateCount}
                    </Badge>
                  </Button>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">Loading states...</p>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
