// First 300 Screen
// Mobile version of First300Page component

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  MapPin,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@fairtradeworker/shared';

const FIRST_300_TOTAL = 300;

export default function First300Screen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  const [claimedZips, setClaimedZips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      // TODO: Replace with actual API calls
      // const [countData, zipsData] = await Promise.all([
      //   apiClient.get('/first300/count'),
      //   apiClient.get('/first300/claimed-zips'),
      // ]);
      // setCount(countData);
      // setClaimedZips(zipsData);
      
      // Mock data
      setCount(247);
      setClaimedZips([
        { zip: '90210', city: 'Beverly Hills', state: 'CA', claimedAt: new Date('2024-01-15') },
        { zip: '10001', city: 'New York', state: 'NY', claimedAt: new Date('2024-01-20') },
        { zip: '33139', city: 'Miami Beach', state: 'FL', claimedAt: new Date('2024-02-01') },
      ]);
    } catch (error) {
      console.error('Failed to load First 300 data:', error);
    } finally {
      setLoading(false);
    }
  };

  const territoriesClaimed = count !== null ? FIRST_300_TOTAL - count : 0;
  const statesCovered = new Set(claimedZips.map(z => z.state)).size;
  const isComplete = count !== null && count <= 0;

  const handleClaimClick = () => {
    (navigation as any).navigate('Territories');
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#0ea5e9" />
        <Text className="text-gray-600 mt-4">Loading First Priority launch...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <Text className="text-3xl font-black text-gray-900 mb-3 text-center">
            First Priority Launch
          </Text>
          <Text className="text-base text-gray-600 text-center">
            The first 300 operators get First Priority on every lead in their county — forever free.
            After that, pricing is FIPS-based and highly competitive (starting at $79 one-time + $7.99/month).
          </Text>
        </View>

        {/* Countdown Counter */}
        <View className="px-4 py-6">
          <View className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-6 items-center">
            <Text className="text-sm font-semibold text-white mb-2">SPOTS REMAINING</Text>
            <Text className="text-6xl font-black text-white mb-2">
              {count !== null ? count : '—'}
            </Text>
            <Text className="text-sm text-white/90">
              {isComplete ? 'First Priority spots are full' : 'First Priority spots available'}
            </Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View className="px-4 mb-4">
          <View className="flex-row gap-3">
            <View className="flex-1 bg-white rounded-xl p-4 border border-gray-200">
              <View className="flex-row items-center mb-2">
                <Clock size={20} color="#0ea5e9" />
                <Text className="text-sm font-semibold text-gray-700 ml-2">Spots Remaining</Text>
              </View>
              <Text className="text-3xl font-black text-primary-600 mb-1">
                {count !== null ? count : '—'}
              </Text>
              <Text className="text-xs text-gray-600">
                {isComplete ? 'Full' : 'Available'}
              </Text>
            </View>

            <View className="flex-1 bg-white rounded-xl p-4 border border-gray-200">
              <View className="flex-row items-center mb-2">
                <CheckCircle size={20} color="#10b981" />
                <Text className="text-sm font-semibold text-gray-700 ml-2">Territories Claimed</Text>
              </View>
              <Text className="text-3xl font-black text-green-600 mb-1">
                {territoriesClaimed}
              </Text>
              <Text className="text-xs text-gray-600">First Priority active</Text>
            </View>

            <View className="flex-1 bg-white rounded-xl p-4 border border-gray-200">
              <View className="flex-row items-center mb-2">
                <MapPin size={20} color="#3b82f6" />
                <Text className="text-sm font-semibold text-gray-700 ml-2">Coverage</Text>
              </View>
              <Text className="text-3xl font-black text-blue-600 mb-1">
                {statesCovered}
              </Text>
              <Text className="text-xs text-gray-600">States covered</Text>
            </View>
          </View>
        </View>

        {/* Claim CTA */}
        {!isComplete && (
          <View className="px-4 mb-4">
            <TouchableOpacity
              onPress={handleClaimClick}
              className="bg-primary-500 rounded-xl p-6 items-center"
            >
              <Text className="text-white text-xl font-bold mb-2">Claim Your Territory</Text>
              <Text className="text-white/90 text-sm text-center mb-4">
                Get First Priority on every lead in your county — forever free
              </Text>
              <View className="flex-row items-center">
                <Text className="text-white font-semibold mr-2">View Territories</Text>
                <ArrowRight size={20} color="#ffffff" />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Claimed Territories List */}
        {claimedZips.length > 0 && (
          <View className="px-4 mb-4">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <Text className="text-lg font-bold text-gray-900 mb-4">Recently Claimed</Text>
              <View className="space-y-3">
                {claimedZips.slice(0, 10).map((zip, index) => (
                  <View key={index} className="flex-row items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <View className="flex-row items-center flex-1">
                      <View className="w-10 h-10 bg-primary-100 rounded-lg items-center justify-center mr-3">
                        <MapPin size={20} color="#0ea5e9" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-gray-900">{zip.zip}</Text>
                        <Text className="text-sm text-gray-600">
                          {zip.city}, {zip.state}
                        </Text>
                      </View>
                    </View>
                    <CheckCircle size={20} color="#10b981" fill="#10b981" />
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Benefits */}
        <View className="px-4 mb-6">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">First Priority Benefits</Text>
            <View className="space-y-3">
              {[
                { title: 'Forever Free', desc: 'No monthly fees, no hidden costs' },
                { title: 'First on Every Lead', desc: 'Get priority access to all leads in your county' },
                { title: 'Exclusive Territory', desc: 'Your county is reserved exclusively for you' },
                { title: 'Full Platform Access', desc: 'All features included at no extra cost' },
              ].map((benefit, index) => (
                <View key={index} className="flex-row items-start">
                  <View className="w-6 h-6 bg-primary-500 rounded-full items-center justify-center mr-3 mt-0.5">
                    <Text className="text-white text-xs font-bold">{index + 1}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900 mb-1">{benefit.title}</Text>
                    <Text className="text-sm text-gray-600">{benefit.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Info Box */}
        <View className="px-4 mb-6">
          <View className="bg-primary-50 rounded-xl p-4 border-2 border-primary-200">
            <View className="flex-row items-center mb-2">
              <TrendingUp size={20} color="#0ea5e9" />
              <Text className="text-lg font-bold text-gray-900 ml-2">Limited Time Offer</Text>
            </View>
            <Text className="text-sm text-gray-700 mb-3">
              After the first 300 territories are claimed, pricing will be based on FIPS data and market demand.
              Claim your territory now to lock in forever-free First Priority access.
            </Text>
            {!isComplete && (
              <TouchableOpacity
                onPress={handleClaimClick}
                className="bg-primary-500 py-3 rounded-lg items-center mt-2"
              >
                <Text className="text-white font-semibold">Claim Your Territory Now</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

