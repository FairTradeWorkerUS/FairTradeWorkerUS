// Enhanced Territories Screen - Comprehensive List View
// Highly intuitive and informational list-only design matching web

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { 
  Search, MapPin, CheckCircle, Lock, X, AlertCircle, Users, DollarSign, 
  Target, Calculator, TrendingUp, TrendingDown, Info, Trophy, Star, Zap
} from 'lucide-react-native';
import { useTerritories } from '@/hooks/useTerritories';
import { useAuth } from '@/hooks/useAuth';
import type { Territory } from '@/types';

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
}

export default function TerritoriesScreen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  const { territories, loading, claimTerritory } = useTerritories({
    autoRefresh: false,
  });
  const [counties, setCounties] = useState<County[]>([]);
  const [filteredCounties, setFilteredCounties] = useState<County[]>([]);
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedRurality, setSelectedRurality] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'population' | 'potential' | 'pricing'>('name');
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [expandedCounty, setExpandedCounty] = useState<string | null>(null);

  // Convert territories to counties format (demo data for now)
  useEffect(() => {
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
  }, []);

  // Filter and sort
  useEffect(() => {
    let filtered = [...counties];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(county => 
        county.county_name.toLowerCase().includes(query) ||
        county.state.toLowerCase().includes(query) ||
        county.fips.includes(query)
      );
    }

    if (selectedState !== 'all') {
      filtered = filtered.filter(county => county.state === selectedState);
    }

    if (selectedRurality !== 'all') {
      filtered = filtered.filter(county => county.rurality === selectedRurality);
    }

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

  const handleClaimTerritory = async () => {
    if (!selectedCounty || !currentUser) {
      Alert.alert('Error', 'Please log in to claim a territory');
      navigation.navigate('Login' as never);
      return;
    }

    setClaiming(true);
    try {
      // Claim territory logic here
      Alert.alert(
        'Success!',
        `You've successfully claimed ${selectedCounty.county_name}, ${selectedCounty.state}!`,
        [{ text: 'OK', onPress: () => setShowClaimModal(false) }]
      );
    } catch (error) {
      console.error('Failed to claim territory:', error);
      Alert.alert('Error', 'Failed to claim territory. Please try again.');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#0ea5e9" />
        <Text className="text-gray-600 mt-4">Loading territories...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900 mb-1">Territories</Text>
        <Text className="text-sm text-gray-600">
          Explore and claim exclusive territories
        </Text>
      </View>

      {/* Search and Filters */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2 mb-3">
          <Search color="#6b7280" size={20} />
          <TextInput
            className="flex-1 ml-2 text-gray-900"
            placeholder="Search counties by name, state, or FIPS..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Buttons */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
          <View className="flex-row gap-2">
            {['all', 'rural', 'small', 'medium', 'metro'].map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setSelectedRurality(type)}
                className={`px-4 py-2 rounded-lg ${
                  selectedRurality === type ? 'bg-blue-500' : 'bg-gray-200'
                }`}
              >
                <Text className={`font-semibold ${
                  selectedRurality === type ? 'text-white' : 'text-gray-700'
                }`}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Results Count */}
      <View className="bg-white px-4 py-2 border-b border-gray-200">
        <Text className="text-sm text-gray-600">
          Showing <Text className="font-semibold">{filteredCounties.length}</Text> of{' '}
          <Text className="font-semibold">{counties.length}</Text> counties
        </Text>
      </View>

      {/* Territory List */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4 space-y-4">
          {filteredCounties.map((county) => {
            const isAvailable = !county.owner_id;
            const isExpanded = expandedCounty === county.id;
            const pricing = getPricing(county);

            return (
              <View
                key={county.id}
                className={`bg-white rounded-xl p-4 shadow-sm border ${
                  county.owner_id ? 'border-amber-300 bg-amber-50' : 'border-gray-200'
                }`}
              >
                {/* Header */}
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 mb-1">
                      <Text className="text-xl font-bold text-gray-900">
                        {county.county_name}, {county.state}
                      </Text>
                      <View className={`px-2 py-1 rounded-lg ${
                        isAvailable ? 'bg-green-100' : 'bg-amber-100'
                      }`}>
                        <View className="flex-row items-center">
                          {isAvailable ? (
                            <>
                              <CheckCircle size={12} color="#22c55e" />
                              <Text className="text-green-700 text-xs font-semibold ml-1">Available</Text>
                            </>
                          ) : (
                            <>
                              <Lock size={12} color="#f59e0b" />
                              <Text className="text-amber-700 text-xs font-semibold ml-1">Claimed</Text>
                            </>
                          )}
                        </View>
                      </View>
                      {county.priority_status === 'first_priority' && (
                        <View className="px-2 py-1 rounded-lg bg-green-100 border border-green-300">
                          <View className="flex-row items-center">
                            <Star size={12} color="#22c55e" />
                            <Text className="text-green-700 text-xs font-semibold ml-1">First Priority</Text>
                          </View>
                        </View>
                      )}
                      {county.priority_status === 'second_priority' && (
                        <View className="px-2 py-1 rounded-lg bg-amber-100 border border-amber-300">
                          <View className="flex-row items-center">
                            <Zap size={12} color="#f59e0b" />
                            <Text className="text-amber-700 text-xs font-semibold ml-1">Second Priority</Text>
                          </View>
                        </View>
                      )}
                    </View>
                    <Text className="text-sm text-gray-500">
                      FIPS: {county.fips} • {county.rurality.charAt(0).toUpperCase() + county.rurality.slice(1)} Area
                    </Text>
                  </View>
                </View>

                {/* Key Metrics */}
                <View className="flex-row flex-wrap -m-1 mb-3">
                  <View className="w-1/2 p-1">
                    <View className="bg-blue-50 rounded-lg p-3">
                      <View className="flex-row items-center mb-1">
                        <Users size={16} color="#3b82f6" />
                        <Text className="text-xs text-gray-600 ml-1">Population</Text>
                      </View>
                      <Text className="text-lg font-bold text-gray-900">{formatNumber(county.population)}</Text>
                    </View>
                  </View>
                  <View className="w-1/2 p-1">
                    <View className="bg-green-50 rounded-lg p-3">
                      <View className="flex-row items-center mb-1">
                        <DollarSign size={16} color="#22c55e" />
                        <Text className="text-xs text-gray-600 ml-1">Market Potential</Text>
                      </View>
                      <Text className="text-lg font-bold text-gray-900">
                        {county.market_potential ? formatCurrency(county.market_potential) : 'N/A'}
                      </Text>
                    </View>
                  </View>
                  <View className="w-1/2 p-1">
                    <View className="bg-purple-50 rounded-lg p-3">
                      <View className="flex-row items-center mb-1">
                        <Target size={16} color="#8b5cf6" />
                        <Text className="text-xs text-gray-600 ml-1">Job Demand</Text>
                      </View>
                      <Text className="text-lg font-bold text-gray-900">
                        {county.job_demand_score || 'N/A'}
                        {county.job_demand_score && <Text className="text-xs text-gray-500">/100</Text>}
                      </Text>
                    </View>
                  </View>
                  <View className="w-1/2 p-1">
                    <View className="bg-orange-50 rounded-lg p-3">
                      <View className="flex-row items-center mb-1">
                        <Calculator size={16} color="#f97316" />
                        <Text className="text-xs text-gray-600 ml-1">Monthly Fee</Text>
                      </View>
                      <Text className="text-lg font-bold text-gray-900">{formatCurrency(pricing)}</Text>
                    </View>
                  </View>
                </View>

                {/* Expanded Details */}
                {isExpanded && (
                  <View className="mt-3 pt-3 border-t border-gray-200">
                    <View className="space-y-2">
                      {county.median_income && (
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-600">Median Income</Text>
                          <Text className="text-sm font-semibold text-gray-900">{formatCurrency(county.median_income)}</Text>
                        </View>
                      )}
                      {county.housing_units && (
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-600">Housing Units</Text>
                          <Text className="text-sm font-semibold text-gray-900">{formatNumber(county.housing_units)}</Text>
                        </View>
                      )}
                      {county.avg_home_value && (
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-600">Avg Home Value</Text>
                          <Text className="text-sm font-semibold text-gray-900">{formatCurrency(county.avg_home_value)}</Text>
                        </View>
                      )}
                      {county.growth_rate !== undefined && (
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-600">Growth Rate</Text>
                          <View className="flex-row items-center">
                            {county.growth_rate > 0 ? (
                              <TrendingUp size={14} color="#22c55e" />
                            ) : (
                              <TrendingDown size={14} color="#ef4444" />
                            )}
                            <Text className="text-sm font-semibold text-gray-900 ml-1">{county.growth_rate}%</Text>
                          </View>
                        </View>
                      )}
                      {county.competition_level && (
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-600">Competition</Text>
                          <View className={`px-2 py-1 rounded ${
                            county.competition_level === 'low' ? 'bg-green-100' :
                            county.competition_level === 'high' ? 'bg-red-100' :
                            'bg-amber-100'
                          }`}>
                            <Text className={`text-xs font-semibold ${
                              county.competition_level === 'low' ? 'text-green-700' :
                              county.competition_level === 'high' ? 'text-red-700' :
                              'text-amber-700'
                            }`}>
                              {county.competition_level.charAt(0).toUpperCase() + county.competition_level.slice(1)}
                            </Text>
                          </View>
                        </View>
                      )}
                      {county.contractor_density && (
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-600">Contractor Density</Text>
                          <Text className="text-sm font-semibold text-gray-900">{county.contractor_density} per 10K</Text>
                        </View>
                      )}
                      <View className="flex-row justify-between">
                        <Text className="text-xs text-gray-600">Projected Job Output</Text>
                        <Text className="text-sm font-semibold text-gray-900">{formatNumber(county.projected_job_output)} jobs/year</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Actions */}
                <View className="flex-row gap-2 mt-3">
                  <TouchableOpacity
                    onPress={() => setExpandedCounty(isExpanded ? null : county.id)}
                    className="flex-1 py-2 px-4 rounded-lg bg-gray-100 items-center"
                  >
                    <View className="flex-row items-center">
                      <Info size={16} color="#6b7280" />
                      <Text className="text-gray-700 font-semibold ml-1">
                        {isExpanded ? 'Less' : 'More'} Info
                      </Text>
                    </View>
                  </TouchableOpacity>
                  {isAvailable && (
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedCounty(county);
                        setShowClaimModal(true);
                      }}
                      className="flex-1 py-2 px-4 rounded-lg bg-blue-500 items-center"
                    >
                      <View className="flex-row items-center">
                        <Trophy size={16} color="#ffffff" />
                        <Text className="text-white font-semibold ml-1">Claim</Text>
                      </View>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Claim Modal */}
      <Modal
        visible={showClaimModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowClaimModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-gray-900">Claim Territory</Text>
              <TouchableOpacity onPress={() => setShowClaimModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {selectedCounty && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text className="text-gray-700 mb-4">
                  Claim exclusive rights to {selectedCounty.county_name}, {selectedCounty.state}
                </Text>

                <View className="bg-blue-50 rounded-lg p-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <AlertCircle size={20} color="#0ea5e9" />
                    <Text className="text-blue-900 font-semibold ml-2">Pricing</Text>
                  </View>
                  <View className="flex-row justify-between mb-2">
                    <Text className="text-blue-800 text-sm">Monthly Fee:</Text>
                    <Text className="text-blue-900 font-bold">{formatCurrency(getPricing(selectedCounty))}</Text>
                  </View>
                  {selectedCounty.market_potential && (
                    <View className="flex-row justify-between">
                      <Text className="text-blue-800 text-sm">Market Potential:</Text>
                      <Text className="text-blue-900 font-bold">{formatCurrency(selectedCounty.market_potential)}</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  onPress={handleClaimTerritory}
                  disabled={claiming}
                  className={`py-4 rounded-xl items-center ${
                    claiming ? 'bg-gray-300' : 'bg-blue-500'
                  }`}
                >
                  {claiming ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text className="text-white font-bold text-lg">
                      Confirm Claim
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
