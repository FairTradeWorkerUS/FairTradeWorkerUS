import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Brain, TrendingUp, TrendingDown, CheckCircle, AlertCircle, ChartLine, Star, Target, Lightning, Calendar, Sparkle, Robot } from 'lucide-react-native';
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

export default function AILearningDashboardScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<LearningFeedback[]>([]);

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    setLoading(true);
    try {
      // Simulate API call
      const mockFeedback: LearningFeedback[] = [
        {
          id: '1',
          predictionType: 'scope',
          performanceMetrics: { accuracy: 0.92, improvement: 0.05 },
          timestamp: new Date().toISOString(),
        },
        {
          id: '2',
          predictionType: 'cost',
          performanceMetrics: { accuracy: 0.88, improvement: 0.03 },
          timestamp: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          predictionType: 'timeline',
          performanceMetrics: { accuracy: 0.85, improvement: 0.02 },
          timestamp: new Date(Date.now() - 172800000).toISOString(),
        },
      ];
      setFeedback(mockFeedback);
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
        accuracyRating: 'No Data',
      };
    }

    const avgAccuracy = feedback.reduce((sum, f) => sum + (f.performanceMetrics.accuracy || 0), 0) / feedback.length;
    const recentTrend = feedback.reduce((sum, f) => sum + (f.performanceMetrics.improvement || 0), 0) / feedback.length;

    let accuracyRating = 'Fair';
    if (avgAccuracy > 0.9) accuracyRating = 'Excellent';
    else if (avgAccuracy > 0.8) accuracyRating = 'Very Good';
    else if (avgAccuracy > 0.7) accuracyRating = 'Good';

    return {
      overallAccuracy: avgAccuracy * 100,
      totalPredictions: feedback.length,
      recentTrend: recentTrend * 100,
      accuracyRating,
    };
  };

  const metrics = calculateMetrics();

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFeedback();
    setRefreshing(false);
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
                AI Learning
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Track AI performance and improvements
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
                {metrics.recentTrend >= 0 ? '+' : ''}{metrics.recentTrend.toFixed(1)}% trend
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
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Learning Rate</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {metrics.recentTrend.toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Learning Insights */}
        <View className="px-4 py-2">
          <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Learning Insights
          </Text>

          <View className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <View className="flex-row items-center mb-2">
              <Target size={20} color="#3b82f6" />
              <Text className={`text-base font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Prediction Accuracy
              </Text>
            </View>
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              AI is learning from your feedback and improving estimate accuracy over time.
            </Text>
            <View className="flex-row items-center mt-3">
              <View className={`flex-1 h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${metrics.overallAccuracy}%`,
                    backgroundColor: metrics.overallAccuracy >= 90 ? '#10b981' : '#f59e0b',
                  }}
                />
              </View>
              <Text className={`text-sm font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {metrics.overallAccuracy.toFixed(0)}%
              </Text>
            </View>
          </View>

          <View className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <View className="flex-row items-center mb-2">
              <Lightning size={20} color="#f59e0b" />
              <Text className={`text-base font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Continuous Improvement
              </Text>
            </View>
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              The AI system continuously learns from project outcomes and contractor feedback to improve future predictions.
            </Text>
          </View>

          <View className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <View className="flex-row items-center mb-2">
              <Sparkle size={20} color="#8b5cf6" />
              <Text className={`text-base font-semibold ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Smart Recommendations
              </Text>
            </View>
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Get personalized recommendations based on your historical performance and industry trends.
            </Text>
          </View>
        </View>

        {/* Recent Feedback */}
        <View className="px-4 py-2">
          <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Recent Learning Data
          </Text>

          {feedback.map(item => (
            <View
              key={item.id}
              className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            >
              <View className="flex-row items-center justify-between mb-2">
                <Text className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {item.predictionType.charAt(0).toUpperCase() + item.predictionType.slice(1)} Prediction
                </Text>
                <View className={`px-3 py-1 rounded-full`} style={{ backgroundColor: '#3b82f6' + '20' }}>
                  <Text className={`text-xs font-semibold`} style={{ color: '#3b82f6' }}>
                    {(item.performanceMetrics.accuracy * 100).toFixed(0)}%
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center mt-2">
                <TrendingUp size={14} color="#10b981" />
                <Text className={`text-xs ml-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  +{(item.performanceMetrics.improvement * 100).toFixed(1)}% improvement
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

