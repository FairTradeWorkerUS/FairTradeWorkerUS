// Contractor Browser Screen
// Mobile version of ContractorBrowser component

import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Search,
  Users,
  Star,
  MapPin,
  Wrench,
  Filter,
  ChevronRight,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@fairtradeworker/shared';
import type { User } from '@/types';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
];

export default function ContractorBrowserScreen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  const [contractors, setContractors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'rating' | 'distance' | 'availability'>('rating');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadContractors();
  }, []);

  const loadContractors = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await apiClient.get<User[]>('/contractors');
      // setContractors(response);
      
      // Mock data for now
      setContractors([
        {
          id: 'contractor-1',
          role: 'contractor',
          email: 'john@example.com',
          name: 'John Smith',
          phone: '555-0100',
          createdAt: new Date(),
          contractorProfile: {
            rating: 4.8,
            completedJobs: 127,
            specialties: ['Roofing', 'Siding'],
            location: { address: '123 Main St, Los Angeles, CA', lat: 34.0522, lng: -118.2437 },
            availability: 'available',
          },
        },
        {
          id: 'contractor-2',
          role: 'contractor',
          email: 'jane@example.com',
          name: 'Jane Doe',
          phone: '555-0101',
          createdAt: new Date(),
          contractorProfile: {
            rating: 4.9,
            completedJobs: 89,
            specialties: ['Plumbing', 'Electrical'],
            location: { address: '456 Oak Ave, New York, NY', lat: 40.7128, lng: -74.0060 },
            availability: 'available',
          },
        },
      ]);
    } catch (error) {
      console.error('Failed to load contractors:', error);
      Alert.alert('Error', 'Failed to load contractors');
    } finally {
      setLoading(false);
    }
  };

  const filteredContractors = useMemo(() => {
    let filtered = contractors.filter(contractor => {
      // State filter
      if (selectedState !== 'all') {
        const contractorState = contractor.contractorProfile?.location?.address?.split(',').pop()?.trim();
        if (contractorState !== selectedState) return false;
      }
      
      // Search filter
      if (searchTerm) {
        const matchesName = contractor.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSkills = contractor.contractorProfile?.specialties?.some(s => 
          s.toLowerCase().includes(searchTerm.toLowerCase())
        );
        return matchesName || matchesSkills;
      }
      
      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          const ratingA = a.contractorProfile?.rating || 0;
          const ratingB = b.contractorProfile?.rating || 0;
          return ratingB - ratingA;
        case 'availability':
          const availA = a.contractorProfile?.availability === 'available' ? 1 : 0;
          const availB = b.contractorProfile?.availability === 'available' ? 1 : 0;
          return availB - availA;
        default:
          return 0;
      }
    });

    return filtered;
  }, [contractors, searchTerm, selectedState, sortBy]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#0ea5e9" />
        <Text className="text-gray-600 mt-4">Loading contractors...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <View className="flex-row items-center mb-4">
          <Users size={24} color="#0ea5e9" fill="#0ea5e9" />
          <View className="ml-3 flex-1">
            <Text className="text-2xl font-bold text-gray-900">Find Contractors</Text>
            <Text className="text-sm text-gray-600">Browse verified professionals</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View className="flex-row gap-2 mb-3">
          <View className="flex-1 flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
            <Search size={20} color="#6b7280" />
            <TextInput
              className="flex-1 ml-2 text-base"
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholder="Search by name or specialty..."
              placeholderTextColor="#9ca3af"
            />
          </View>
          <TouchableOpacity
            onPress={() => setShowFilters(!showFilters)}
            className="bg-gray-200 px-4 py-2 rounded-lg items-center justify-center"
          >
            <Filter size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        {showFilters && (
          <View className="bg-gray-50 rounded-lg p-3 space-y-3">
            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-2">State</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setSelectedState('all')}
                    className={`px-4 py-2 rounded-lg ${
                      selectedState === 'all' ? 'bg-primary-500' : 'bg-white'
                    }`}
                  >
                    <Text className={`font-semibold ${
                      selectedState === 'all' ? 'text-white' : 'text-gray-700'
                    }`}>
                      All
                    </Text>
                  </TouchableOpacity>
                  {US_STATES.slice(0, 10).map((state) => (
                    <TouchableOpacity
                      key={state}
                      onPress={() => setSelectedState(state)}
                      className={`px-4 py-2 rounded-lg ${
                        selectedState === state ? 'bg-primary-500' : 'bg-white'
                      }`}
                    >
                      <Text className={`font-semibold ${
                        selectedState === state ? 'text-white' : 'text-gray-700'
                      }`}>
                        {state}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-2">Sort By</Text>
              <View className="flex-row gap-2">
                {[
                  { id: 'rating', label: 'Rating' },
                  { id: 'availability', label: 'Availability' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    onPress={() => setSortBy(option.id as any)}
                    className={`px-4 py-2 rounded-lg ${
                      sortBy === option.id ? 'bg-primary-500' : 'bg-white'
                    }`}
                  >
                    <Text className={`font-semibold ${
                      sortBy === option.id ? 'text-white' : 'text-gray-700'
                    }`}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Results */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          <Text className="text-sm text-gray-600 mb-4">
            {filteredContractors.length} contractor{filteredContractors.length !== 1 ? 's' : ''} found
          </Text>

          {filteredContractors.length === 0 ? (
            <View className="items-center py-12">
              <Users size={64} color="#9ca3af" />
              <Text className="text-gray-600 mt-4 text-center">No contractors found</Text>
              <Text className="text-sm text-gray-500 mt-1 text-center">
                Try adjusting your search or filters
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {filteredContractors.map((contractor) => (
                <TouchableOpacity
                  key={contractor.id}
                  onPress={() => {
                    // Navigate to contractor profile
                    Alert.alert('Contractor Profile', `View profile for ${contractor.name}`);
                  }}
                  className="bg-white rounded-xl p-4 border border-gray-200"
                >
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-gray-900">{contractor.name}</Text>
                      {contractor.contractorProfile?.specialties && (
                        <View className="flex-row flex-wrap gap-2 mt-2">
                          {contractor.contractorProfile.specialties.slice(0, 3).map((specialty, i) => (
                            <View key={i} className="bg-primary-100 px-2 py-1 rounded">
                              <Text className="text-xs font-semibold text-primary-700">{specialty}</Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                    <View className="items-end">
                      <View className="flex-row items-center">
                        <Star size={18} color="#fbbf24" fill="#fbbf24" />
                        <Text className="text-base font-bold text-gray-900 ml-1">
                          {contractor.contractorProfile?.rating?.toFixed(1) || 'N/A'}
                        </Text>
                      </View>
                      <Text className="text-xs text-gray-500 mt-1">
                        {contractor.contractorProfile?.completedJobs || 0} jobs
                      </Text>
                    </View>
                  </View>

                  {contractor.contractorProfile?.location?.address && (
                    <View className="flex-row items-center mb-2">
                      <MapPin size={16} color="#6b7280" />
                      <Text className="text-sm text-gray-600 ml-1" numberOfLines={1}>
                        {contractor.contractorProfile.location.address}
                      </Text>
                    </View>
                  )}

                  <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
                    <View className={`px-3 py-1 rounded-full ${
                      contractor.contractorProfile?.availability === 'available'
                        ? 'bg-green-100'
                        : 'bg-gray-100'
                    }`}>
                      <Text className={`text-xs font-semibold ${
                        contractor.contractorProfile?.availability === 'available'
                          ? 'text-green-700'
                          : 'text-gray-700'
                      }`}>
                        {contractor.contractorProfile?.availability === 'available' ? 'Available' : 'Busy'}
                      </Text>
                    </View>
                    <ChevronRight size={20} color="#6b7280" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

