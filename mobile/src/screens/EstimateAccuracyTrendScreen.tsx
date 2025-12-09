import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Brain, TrendingUp, TrendingDown, Target, CheckCircle, Lightning, Sparkle } from 'lucide-react-native';
import { ActionCard } from '../components/ActionCard';
import { PushableButton } from '../components/PushableButton';

interface LearningFeedback {
  id: string;
  predictionType: string;
  performanceMetrics: {
    accuracy: number;
    improvement: number;
  };
  timestamp: string;
}

export default function EstimateAccuracyTrendScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<LearningFeedback[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const hasCelebratedRef = useRef(false);

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    setLoading(true);
    try {
      // Simulate API call - filter for scope predictions
      const mockFeedback: LearningFeedback[] = [
        {
          id: '1',
          predictionType: 'scope',
          performanceMetrics: { accuracy: 0.92, improvement: 0.05 },
          timestamp: new Date().toISOString(),
        },
        {
          id: '2',
          predictionType: 'scope',
          performanceMetrics: { accuracy: 0.88, improvement: 0.03 },
          timestamp: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          predictionType: 'scope',
          performanceMetrics: { accuracy: 0.85, improvement: 0.02 },
          timestamp: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: '4',
          predictionType: 'scope',
          performanceMetrics: { accuracy: 0.90, improvement: 0.04 },
          timestamp: new Date(Date.now() - 259200000).toISOString(),
        },
      ];
      
      const scopeFeedback = mockFeedback.filter(f => f.predictionType === 'scope');
      setFeedback(scopeFeedback);
      
      // Check if accuracy crossed 90% for the first time
      if (scopeFeedback.length > 0 && !hasCelebratedRef.current) {
        const recent = scopeFeedback.slice(-30);
        const avgAccuracy = recent.reduce((sum, f) => sum + (f.performanceMetrics.accuracy || 0), 0) / recent.length;
        if (avgAccuracy >= 0.9) {
          setShowConfetti(true);
          hasCelebratedRef.current = true;
          setTimeout(() => setShowConfetti(false), 3000);
        }
      }
    } catch (error) {
      console.error('Failed to load feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = () => {
    if (feedback.length === 0) {
      return {
        overallAccuracy: 0,
        totalPredictions: 0,
        recentTrend: 0,
        weekOverWeek: 0,
        accuracyRating: 'No Data',
      };
    }

    const recent = feedback.slice(-30);
    const avgAccuracy = recent.reduce((sum, f) => sum + (f.performanceMetrics.accuracy || 0), 0) / recent.length;
    
    const lastWeek = feedback.slice(-7);
    const previousWeek = feedback.slice(-14, -7);
    
    const lastWeekAccuracy = lastWeek.length > 0
      ? lastWeek.reduce((sum, f) => sum + (f.performanceMetrics.accuracy || 0), 0) / lastWeek.length
      : 0;
    
    const previousWeekAccuracy = previousWeek.length > 0
      ? previousWeek.reduce((sum, f) => sum + (f.performanceMetrics.accuracy || 0), 0) / previousWeek.length
      : 0;
    
    const weekOverWeek = previousWeekAccuracy > 0
      ? ((lastWeekAccuracy - previousWeekAccuracy) / previousWeekAccuracy) * 100
      : 0;

    let accuracyRating = 'Fair';
    if (avgAccuracy > 0.9) accuracyRating = 'Excellent';
    else if (avgAccuracy > 0.8) accuracyRating = 'Very Good';
    else if (avgAccuracy > 0.7) accuracyRating = 'Good';

    return {
      overallAccuracy: avgAccuracy * 100,
      totalPredictions: feedback.length,
      recentTrend: weekOverWeek,
      weekOverWeek,
      accuracyRating,
    };
  };

  const metrics = calculateMetrics();

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFeedback();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <View className="flex-1 items-center justify-center">
          <Text className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (metrics.totalPredictions === 0) {
    return (
      <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <ScrollView className="flex-1">
          <View className={`px-4 pt-4 pb-2 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Estimate Accuracy
                </Text>
                <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Track AI estimate accuracy trends
                </Text>
              </View>
              <View className={`w-12 h-12 rounded-full items-center justify-center`} style={{ backgroundColor: '#3b82f6' + '20' }}>
                <Brain size={24} color="#3b82f6" />
              </View>
            </View>
          </View>
          <View className="items-center justify-center py-12 px-4">
            <Sparkle size={64} color={isDark ? '#6b7280' : '#9ca3af'} />
            <Text className={`text-lg font-semibold mt-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              No Estimates Yet
            </Text>
            <Text className={`text-sm mt-2 text-center ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              Complete jobs with AI estimates to see accuracy trends
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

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
                Estimate Accuracy
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Track AI estimate accuracy trends
              </Text>
            </View>
            <View className={`w-12 h-12 rounded-full items-center justify-center`} style={{ backgroundColor: '#3b82f6' + '20' }}>
              <Brain size={24} color="#3b82f6" />
            </View>
          </View>

          {/* Main Stats */}
          <View className={`rounded-xl p-4 mb-4 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <View className="flex-row items-center justify-between mb-3">
              <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Overall Accuracy</Text>
              <View className={`px-3 py-1 rounded-full`} style={{ backgroundColor: metrics.overallAccuracy >= 90 ? '#10b981' + '20' : '#f59e0b' + '20' }}>
                <Text className={`text-xs font-semibold`} style={{ color: metrics.overallAccuracy >= 90 ? '#10b981' : '#f59e0b' }}>
                  {metrics.accuracyRating}
                </Text>
              </View>
            </View>
            <Text className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {metrics.overallAccuracy.toFixed(1)}%
            </Text>
            <View className="flex-row items-center mt-2">
              {metrics.recentTrend >= 0 ? (
                <TrendingUp size={16} color="#10b981" />
              ) : (
                <TrendingDown size={16} color="#ef4444" />
              )}
              <Text className={`text-sm ml-1 ${metrics.recentTrend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {metrics.recentTrend >= 0 ? '+' : ''}{metrics.recentTrend.toFixed(1)}% week over week
              </Text>
            </View>
          </View>

          {/* Stats Grid */}
          <View className="flex-row gap-2 mb-4">
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Predictions</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {metrics.totalPredictions}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Recent Trend</Text>
              <Text className={`text-xl font-bold ${metrics.recentTrend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {metrics.recentTrend >= 0 ? '+' : ''}{metrics.recentTrend.toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Accuracy Trend */}
        <View className="px-4 py-2">
          <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Accuracy Trend
          </Text>

          <View className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <Target size={20} color="#3b82f6" />
                <Text className={`text-base font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Recent Performance
                </Text>
              </View>
              <View className={`px-3 py-1 rounded-full`} style={{ backgroundColor: '#3b82f6' + '20' }}>
                <Text className={`text-xs font-semibold`} style={{ color: '#3b82f6' }}>
                  {metrics.accuracyRating}
                </Text>
              </View>
            </View>
            
            <View className="flex-row items-center mb-2">
              <View className={`flex-1 h-3 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <View
                  className="h-3 rounded-full"
                  style={{
                    width: `${metrics.overallAccuracy}%`,
                    backgroundColor: metrics.overallAccuracy >= 90 ? '#10b981' : metrics.overallAccuracy >= 80 ? '#f59e0b' : '#ef4444',
                  }}
                />
              </View>
              <Text className={`text-sm font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {metrics.overallAccuracy.toFixed(0)}%
              </Text>
            </View>

            <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Based on last {Math.min(30, feedback.length)} predictions
            </Text>
          </View>

          {/* Recent Feedback */}
          <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Recent Estimates
          </Text>

          {feedback.slice(-10).reverse().map(item => (
            <View
              key={item.id}
              className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            >
              <View className="flex-row items-center justify-between mb-2">
                <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {new Date(item.timestamp).toLocaleDateString()}
                </Text>
                <View className={`px-3 py-1 rounded-full`} style={{ backgroundColor: '#3b82f6' + '20' }}>
                  <Text className={`text-xs font-semibold`} style={{ color: '#3b82f6' }}>
                    {(item.performanceMetrics.accuracy * 100).toFixed(0)}%
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center mt-2">
                <View className={`flex-1 h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <View
                    className="h-2 rounded-full"
                    style={{
                      width: `${item.performanceMetrics.accuracy * 100}%`,
                      backgroundColor: item.performanceMetrics.accuracy >= 0.9 ? '#10b981' : item.performanceMetrics.accuracy >= 0.8 ? '#f59e0b' : '#ef4444',
                    }}
                  />
                </View>
              </View>
              {item.performanceMetrics.improvement > 0 && (
                <View className="flex-row items-center mt-2">
                  <TrendingUp size={14} color="#10b981" />
                  <Text className={`text-xs ml-1 text-green-500`}>
                    +{(item.performanceMetrics.improvement * 100).toFixed(1)}% improvement
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

