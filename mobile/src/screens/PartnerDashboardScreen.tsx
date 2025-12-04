// Partner Dashboard Screen
// Mobile version of PartnerDashboard component (Enterprise feature)

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  BarChart3,
  Settings,
  Link,
  CheckCircle,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@fairtradeworker/shared';

interface PartnerData {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'inactive';
  apiKeys: number;
  totalCalls: number;
  revenue: number;
  integrations: string[];
  createdAt: Date;
}

export default function PartnerDashboardScreen() {
  const { user: currentUser } = useAuth();
  const [partnerData, setPartnerData] = useState<PartnerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCalls: 0,
    activeIntegrations: 0,
    monthlyRevenue: 0,
    apiKeys: 0,
  });

  useEffect(() => {
    if (currentUser && currentUser.role === 'operator') {
      loadPartnerData();
    }
  }, [currentUser]);

  const loadPartnerData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await apiClient.get<PartnerData>(`/partners/${currentUser?.id}`);
      // setPartnerData(response);
      
      // Mock data
      setPartnerData({
        id: 'partner-1',
        name: 'Enterprise Partner',
        status: 'active',
        apiKeys: 3,
        totalCalls: 45230,
        revenue: 125000,
        integrations: ['API', 'Webhooks', 'White Label'],
        createdAt: new Date('2024-01-01'),
      });

      setStats({
        totalCalls: 45230,
        activeIntegrations: 3,
        monthlyRevenue: 125000,
        apiKeys: 3,
      });
    } catch (error) {
      console.error('Failed to load partner data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser || currentUser.role !== 'operator') {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center px-6">
        <Building2 size={64} color="#9ca3af" />
        <Text className="text-xl font-bold text-gray-900 mt-4 mb-2">Partner Access Required</Text>
        <Text className="text-gray-600 text-center">
          This dashboard is available for enterprise partners only
        </Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#0ea5e9" />
        <Text className="text-gray-600 mt-4">Loading partner dashboard...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Building2 size={24} color="#0ea5e9" fill="#0ea5e9" />
            <View className="ml-3">
              <Text className="text-2xl font-bold text-gray-900">Partner Dashboard</Text>
              <Text className="text-sm text-gray-600">{partnerData?.name}</Text>
            </View>
          </View>
          <View className={`px-3 py-1 rounded-full ${
            partnerData?.status === 'active' ? 'bg-green-100' : 'bg-gray-100'
          }`}>
            <Text className={`text-xs font-semibold ${
              partnerData?.status === 'active' ? 'text-green-700' : 'text-gray-700'
            }`}>
              {partnerData?.status?.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Key Stats */}
        <View className="p-4">
          <View className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'Total API Calls',
                value: stats.totalCalls.toLocaleString(),
                icon: BarChart3,
                color: '#0ea5e9',
              },
              {
                label: 'Active Integrations',
                value: stats.activeIntegrations.toString(),
                icon: Link,
                color: '#10b981',
              },
              {
                label: 'Monthly Revenue',
                value: `$${(stats.monthlyRevenue / 1000).toFixed(0)}k`,
                icon: DollarSign,
                color: '#f59e0b',
              },
              {
                label: 'API Keys',
                value: stats.apiKeys.toString(),
                icon: Settings,
                color: '#8b5cf6',
              },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <View key={stat.label} className="bg-white rounded-xl p-4 border border-gray-200">
                  <View className="w-10 h-10 rounded-lg items-center justify-center mb-2" style={{ backgroundColor: `${stat.color}20` }}>
                    <Icon size={20} color={stat.color} />
                  </View>
                  <Text className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</Text>
                  <Text className="text-xs text-gray-600">{stat.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Integrations */}
        {partnerData?.integrations && partnerData.integrations.length > 0 && (
          <View className="px-4 mb-4">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <Text className="text-lg font-bold text-gray-900 mb-4">Active Integrations</Text>
              <View className="space-y-3">
                {partnerData.integrations.map((integration, index) => (
                  <View key={index} className="flex-row items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <View className="flex-row items-center">
                      <CheckCircle size={20} color="#10b981" fill="#10b981" />
                      <Text className="text-base font-semibold text-gray-900 ml-3">{integration}</Text>
                    </View>
                    <View className="bg-green-100 px-3 py-1 rounded-full">
                      <Text className="text-xs font-semibold text-green-700">Active</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">Quick Actions</Text>
            <View className="space-y-3">
              {[
                { label: 'Manage API Keys', icon: Settings, action: () => Alert.alert('API Keys', 'Navigate to API key management') },
                { label: 'View Analytics', icon: BarChart3, action: () => Alert.alert('Analytics', 'Navigate to analytics') },
                { label: 'Integration Settings', icon: Link, action: () => Alert.alert('Integrations', 'Navigate to integration settings') },
              ].map((action, index) => {
                const Icon = action.icon;
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={action.action}
                    className="flex-row items-center justify-between py-3 border-b border-gray-100 last:border-0"
                  >
                    <View className="flex-row items-center">
                      <Icon size={20} color="#6b7280" />
                      <Text className="text-base font-semibold text-gray-900 ml-3">{action.label}</Text>
                    </View>
                    <TrendingUp size={20} color="#6b7280" />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Partner Info */}
        <View className="px-4 mb-6">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">Partner Information</Text>
            <View className="space-y-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-700">Partner Since</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {partnerData?.createdAt ? new Date(partnerData.createdAt).toLocaleDateString() : 'N/A'}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-700">Status</Text>
                <View className={`px-3 py-1 rounded-full ${
                  partnerData?.status === 'active' ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Text className={`text-xs font-semibold ${
                    partnerData?.status === 'active' ? 'text-green-700' : 'text-gray-700'
                  }`}>
                    {partnerData?.status?.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-700">Total Revenue</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  ${partnerData?.revenue.toLocaleString() || '0'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

