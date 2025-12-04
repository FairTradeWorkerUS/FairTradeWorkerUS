// Analytics Dashboard Screen
// Mobile version of AnalyticsDashboard component

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Users,
  Briefcase,
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  MapPin,
  Star,
  Info,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@fairtradeworker/shared';
import type { Analytics } from '@/types';

export default function AnalyticsDashboardScreen() {
  const { user: currentUser } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    if (currentUser) {
      loadAnalytics();
    }
  }, [currentUser, timeRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await apiClient.get<Analytics>(`/analytics?timeRange=${timeRange}`);
      // setAnalytics(response);
      
      // Mock data
      setAnalytics({
        totalUsers: 1250,
        totalContractors: 342,
        totalHomeowners: 890,
        totalOperators: 18,
        totalJobs: 2847,
        completedJobs: 2156,
        totalRevenue: 2847000,
        averageJobValue: 1320,
        platformAccuracy: 87.5,
        topStates: [
          { state: 'CA', jobs: 456 },
          { state: 'TX', jobs: 389 },
          { state: 'FL', jobs: 312 },
        ],
        topServices: [
          { category: 'Roofing', count: 892 },
          { category: 'Plumbing', count: 567 },
          { category: 'Electrical', count: 445 },
        ],
        revenueByMonth: [
          { month: 'Jan', revenue: 245000 },
          { month: 'Feb', revenue: 289000 },
          { month: 'Mar', revenue: 312000 },
        ],
        learningMetrics: {
          totalPredictions: 12500,
          avgAccuracy: 87.5,
          confidenceScore: 0.89,
        },
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center">
        <ActivityIndicator size="large" color="#0ea5e9" />
        <Text className="text-gray-600 mt-4">Loading analytics...</Text>
      </SafeAreaView>
    );
  }

  if (!analytics) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center px-6">
        <BarChart3 size={64} color="#9ca3af" />
        <Text className="text-xl font-bold text-gray-900 mt-4 mb-2">No Data Available</Text>
        <Text className="text-gray-600 text-center">
          Analytics data will appear here once available
        </Text>
      </SafeAreaView>
    );
  }

  const stats = [
    {
      label: 'Total Users',
      value: analytics.totalUsers.toLocaleString(),
      icon: Users,
      color: '#0ea5e9',
      trend: '+12.5%',
      trendUp: true,
    },
    {
      label: 'Active Contractors',
      value: analytics.totalContractors.toLocaleString(),
      icon: Star,
      color: '#10b981',
      trend: '+8.3%',
      trendUp: true,
    },
    {
      label: 'Total Jobs',
      value: analytics.totalJobs.toLocaleString(),
      icon: Briefcase,
      color: '#f59e0b',
      trend: '+15.7%',
      trendUp: true,
    },
    {
      label: 'Total Revenue',
      value: `$${(analytics.totalRevenue / 1000).toFixed(0)}k`,
      icon: DollarSign,
      color: '#8b5cf6',
      trend: '+22.1%',
      trendUp: true,
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      {/* Header */}
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <BarChart3 size={24} color="#0ea5e9" fill="#0ea5e9" />
            <Text className="text-2xl font-bold text-gray-900 ml-2">Analytics</Text>
          </View>
        </View>

        {/* Time Range Selector */}
        <View className="flex-row gap-2">
          {[
            { id: 'week', label: 'Week' },
            { id: 'month', label: 'Month' },
            { id: 'quarter', label: 'Quarter' },
            { id: 'year', label: 'Year' },
          ].map((range) => (
            <TouchableOpacity
              key={range.id}
              onPress={() => setTimeRange(range.id as any)}
              className={`px-4 py-2 rounded-lg ${
                timeRange === range.id ? 'bg-primary-500' : 'bg-gray-100'
              }`}
            >
              <Text className={`font-semibold ${
                timeRange === range.id ? 'text-white' : 'text-gray-700'
              }`}>
                {range.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Key Stats */}
        <View className="p-4">
          <View className="flex-row flex-wrap gap-3">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <View key={stat.label} className="bg-white rounded-xl p-4 border border-gray-200">
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="w-10 h-10 rounded-lg items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                      <Icon size={20} color={stat.color} />
                    </View>
                    <View className="flex-row items-center">
                      {stat.trendUp ? (
                        <TrendingUp size={16} color="#10b981" />
                      ) : (
                        <TrendingDown size={16} color="#ef4444" />
                      )}
                      <Text className={`text-xs font-semibold ml-1 ${
                        stat.trendUp ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stat.trend}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</Text>
                  <Text className="text-xs text-gray-600">{stat.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Additional Metrics */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">Performance Metrics</Text>
            <View className="space-y-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-700">Completed Jobs</Text>
                <Text className="text-base font-semibold text-gray-900">
                  {analytics.completedJobs.toLocaleString()}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-700">Average Job Value</Text>
                <Text className="text-base font-semibold text-gray-900">
                  ${analytics.averageJobValue.toLocaleString()}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-700">Platform Accuracy</Text>
                <Text className="text-base font-semibold text-gray-900">
                  {analytics.platformAccuracy.toFixed(1)}%
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Top States */}
        {analytics.topStates && analytics.topStates.length > 0 && (
          <View className="px-4 mb-4">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <View className="flex-row items-center mb-4">
                <MapPin size={20} color="#0ea5e9" />
                <Text className="text-lg font-bold text-gray-900 ml-2">Top States</Text>
              </View>
              <View className="space-y-3">
                {analytics.topStates.map((state, index) => (
                  <View key={state.state} className="flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <View className="flex-row items-center">
                      <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center mr-3">
                        <Text className="text-xs font-bold text-primary-700">{index + 1}</Text>
                      </View>
                      <Text className="text-base font-semibold text-gray-900">{state.state}</Text>
                    </View>
                    <Text className="text-base text-gray-700">{state.jobs.toLocaleString()} jobs</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Top Services */}
        {analytics.topServices && analytics.topServices.length > 0 && (
          <View className="px-4 mb-4">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <View className="flex-row items-center mb-4">
                <Wrench size={20} color="#0ea5e9" />
                <Text className="text-lg font-bold text-gray-900 ml-2">Top Services</Text>
              </View>
              <View className="space-y-3">
                {analytics.topServices.map((service, index) => (
                  <View key={service.category} className="flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <View className="flex-row items-center">
                      <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center mr-3">
                        <Text className="text-xs font-bold text-primary-700">{index + 1}</Text>
                      </View>
                      <Text className="text-base font-semibold text-gray-900">{service.category}</Text>
                    </View>
                    <Text className="text-base text-gray-700">{service.count.toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Learning Metrics */}
        {analytics.learningMetrics && (
          <View className="px-4 mb-6">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <View className="flex-row items-center mb-4">
                <Info size={20} color="#0ea5e9" />
                <Text className="text-lg font-bold text-gray-900 ml-2">AI Learning Metrics</Text>
              </View>
              <View className="space-y-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-gray-700">Total Predictions</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {analytics.learningMetrics.totalPredictions.toLocaleString()}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-gray-700">Average Accuracy</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {analytics.learningMetrics.avgAccuracy.toFixed(1)}%
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-gray-700">Confidence Score</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {(analytics.learningMetrics.confidenceScore * 100).toFixed(1)}%
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

