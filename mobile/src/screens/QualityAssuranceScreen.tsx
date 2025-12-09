import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ShieldCheck, CheckCircle, XCircle, Clock, AlertCircle, FileText, Camera, Star, TrendingUp, Search, SlidersHorizontal, Download, Plus } from 'lucide-react-native';
import { ActionCard } from '../components/ActionCard';
import { PushableButton } from '../components/PushableButton';

interface QualityCheck {
  id: string;
  project: string;
  type: 'safety' | 'workmanship' | 'compliance' | 'final-inspection';
  status: 'passed' | 'failed' | 'pending' | 'in-progress';
  inspector: string;
  date: string;
  score: number;
  issues: string[];
  notes: string;
  photos?: string[];
}

export default function QualityAssuranceScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [checks, setChecks] = useState<QualityCheck[]>([
    {
      id: '1',
      project: 'Kitchen Remodel - Johnson',
      type: 'final-inspection',
      status: 'passed',
      inspector: 'John Martinez',
      date: '2025-01-18',
      score: 95,
      issues: [],
      notes: 'All work completed to specifications. Excellent quality.',
    },
    {
      id: '2',
      project: 'Roof Replacement - Wilson',
      type: 'safety',
      status: 'in-progress',
      inspector: 'Sarah Johnson',
      date: '2025-01-19',
      score: 0,
      issues: ['Safety equipment not properly secured'],
      notes: 'Inspection in progress. Minor safety issues to address.',
    },
    {
      id: '3',
      project: 'Bathroom Renovation - Smith',
      type: 'workmanship',
      status: 'failed',
      inspector: 'Mike Chen',
      date: '2025-01-17',
      score: 65,
      issues: ['Tile alignment issues', 'Grout quality below standard'],
      notes: 'Workmanship issues identified. Requires correction before proceeding.',
    },
    {
      id: '4',
      project: 'Deck Construction - Brown',
      type: 'compliance',
      status: 'pending',
      inspector: 'Lisa Anderson',
      date: '2025-01-20',
      score: 0,
      issues: [],
      notes: 'Scheduled for compliance inspection.',
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return '#10b981';
      case 'failed':
        return '#ef4444';
      case 'pending':
        return '#f59e0b';
      case 'in-progress':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return CheckCircle;
      case 'failed':
        return XCircle;
      case 'pending':
        return Clock;
      case 'in-progress':
        return AlertCircle;
      default:
        return Clock;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'safety':
        return ShieldCheck;
      case 'workmanship':
        return CheckCircle;
      case 'compliance':
        return FileText;
      case 'final-inspection':
        return Star;
      default:
        return CheckCircle;
    }
  };

  const filteredChecks = checks.filter(check => {
    const matchesType = filterType === 'all' || check.type === filterType;
    const matchesStatus = filterStatus === 'all' || check.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const passedCount = checks.filter(c => c.status === 'passed').length;
  const failedCount = checks.filter(c => c.status === 'failed').length;
  const avgScore = checks.filter(c => c.score > 0).reduce((sum, c) => sum + c.score, 0) / checks.filter(c => c.score > 0).length || 0;

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className={`px-4 pt-4 pb-2 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Quality Assurance
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Track inspections and quality checks
              </Text>
            </View>
            <TouchableOpacity
              className={`w-12 h-12 rounded-full items-center justify-center ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
            >
              <Plus size={24} color={isDark ? '#fff' : '#000'} />
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View className="flex-row gap-2 mb-4">
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Passed</Text>
              <Text className={`text-xl font-bold text-green-500`}>
                {passedCount}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Failed</Text>
              <Text className={`text-xl font-bold text-red-500`}>
                {failedCount}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Avg Score</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {avgScore > 0 ? avgScore.toFixed(0) : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Filters */}
        <View className={`px-4 py-2 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
            <TouchableOpacity
              className={`px-4 py-2 rounded-full ${filterType === 'all' ? (isDark ? 'bg-blue-600' : 'bg-blue-500') : (isDark ? 'bg-gray-800' : 'bg-gray-100')}`}
              onPress={() => setFilterType('all')}
            >
              <Text className={`text-sm font-medium ${filterType === 'all' ? 'text-white' : (isDark ? 'text-gray-300' : 'text-gray-700')}`}>
                All Types
              </Text>
            </TouchableOpacity>
            {['safety', 'workmanship', 'compliance', 'final-inspection'].map(type => (
              <TouchableOpacity
                key={type}
                className={`px-4 py-2 rounded-full ${filterType === type ? (isDark ? 'bg-blue-600' : 'bg-blue-500') : (isDark ? 'bg-gray-800' : 'bg-gray-100')}`}
                onPress={() => setFilterType(type)}
              >
                <Text className={`text-sm font-medium ${filterType === type ? 'text-white' : (isDark ? 'text-gray-300' : 'text-gray-700')}`}>
                  {type.replace('-', ' ').toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Quality Checks */}
        <View className="px-4 py-2">
          {filteredChecks.map(check => {
            const StatusIcon = getStatusIcon(check.status);
            const TypeIcon = getTypeIcon(check.type);
            
            return (
              <TouchableOpacity
                key={check.id}
                className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
                activeOpacity={0.7}
              >
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1">
                    <Text className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {check.project}
                    </Text>
                    <View className="flex-row items-center mt-1">
                      <TypeIcon size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text className={`text-xs ml-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {check.type.replace('-', ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View className={`px-3 py-1 rounded-full flex-row items-center`} style={{ backgroundColor: getStatusColor(check.status) + '20' }}>
                    <StatusIcon size={14} color={getStatusColor(check.status)} />
                    <Text className={`text-xs font-medium ml-1`} style={{ color: getStatusColor(check.status) }}>
                      {check.status.replace('-', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>

                {check.score > 0 && (
                  <View className="flex-row items-center mb-2">
                    <View className={`flex-1 h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <View
                        className="h-2 rounded-full"
                        style={{
                          width: `${check.score}%`,
                          backgroundColor: check.score >= 80 ? '#10b981' : check.score >= 60 ? '#f59e0b' : '#ef4444',
                        }}
                      />
                    </View>
                    <Text className={`text-sm font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {check.score}%
                    </Text>
                  </View>
                )}

                {check.issues.length > 0 && (
                  <View className={`rounded-lg p-2 mb-2 ${isDark ? 'bg-red-900/20' : 'bg-red-50'}`}>
                    <Text className={`text-xs font-semibold mb-1 ${isDark ? 'text-red-300' : 'text-red-900'}`}>
                      Issues Found:
                    </Text>
                    {check.issues.map((issue, idx) => (
                      <Text key={idx} className={`text-xs ${isDark ? 'text-red-200' : 'text-red-800'}`}>
                        • {issue}
                      </Text>
                    ))}
                  </View>
                )}

                <View className="flex-row items-center justify-between mt-2 pt-2 border-t" style={{ borderColor: isDark ? '#374151' : '#e5e7eb' }}>
                  <View>
                    <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Inspector: {check.inspector}
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Date: {check.date}
                    </Text>
                  </View>
                  <TouchableOpacity className={`p-2 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <FileText size={16} color={isDark ? '#fff' : '#000'} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {filteredChecks.length === 0 && (
          <View className="items-center justify-center py-12">
            <ShieldCheck size={48} color={isDark ? '#6b7280' : '#9ca3af'} />
            <Text className={`text-lg font-semibold mt-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              No quality checks found
            </Text>
            <Text className={`text-sm mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              Try adjusting your filters
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

