// Intelligence API Manager Screen
// Mobile version of IntelligenceAPIManager component

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Key,
  Code,
  TrendingUp,
  Zap,
  Lock,
  CheckCircle,
  Copy,
  Eye,
  EyeOff,
  CreditCard,
  BarChart3,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@fairtradeworker/shared';
import { Clipboard, Share } from 'react-native';

interface APIKey {
  id: string;
  key: string;
  userId: string;
  name: string;
  tier: 'free' | 'professional' | 'enterprise';
  status: 'active' | 'revoked' | 'expired';
  callsUsed: number;
  callsLimit: number;
  resetDate: Date;
  createdAt: Date;
  lastUsedAt?: Date;
}

export default function IntelligenceAPIManagerScreen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyTier, setNewKeyTier] = useState<'free' | 'professional' | 'enterprise'>('free');
  const [loading, setLoading] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'keys' | 'usage' | 'pricing' | 'docs'>('keys');
  const [usageMetrics, setUsageMetrics] = useState<any>(null);

  useEffect(() => {
    if (currentUser) {
      loadAPIKeys();
      loadUsageMetrics();
    }
  }, [currentUser]);

  const loadAPIKeys = async () => {
    if (!currentUser) return;
    try {
      // TODO: Replace with actual API call
      // const response = await apiClient.get<APIKey[]>(`/intelligence/api-keys?userId=${currentUser.id}`);
      // setApiKeys(response);
      
      // Mock data for now
      setApiKeys([
        {
          id: 'key-1',
          key: 'sk_live_1234567890abcdef',
          userId: currentUser.id,
          name: 'Production Key',
          tier: 'professional',
          status: 'active',
          callsUsed: 3420,
          callsLimit: 10000,
          resetDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          createdAt: new Date('2024-01-01'),
          lastUsedAt: new Date(),
        },
      ]);
    } catch (error) {
      console.error('Failed to load API keys:', error);
    }
  };

  const loadUsageMetrics = async () => {
    if (!currentUser) return;
    try {
      // TODO: Replace with actual API call
      // const metrics = await apiClient.get(`/intelligence/usage-metrics?userId=${currentUser.id}`);
      // setUsageMetrics(metrics);
      
      // Mock data
      setUsageMetrics({
        totalCalls: 3420,
        callsThisMonth: 3420,
        callsRemaining: 6580,
        topEndpoints: [
          { endpoint: '/api/v1/job-scope', calls: 1200 },
          { endpoint: '/api/v1/instant-quote', calls: 800 },
          { endpoint: '/api/v1/contractor-match', calls: 600 },
        ],
      });
    } catch (error) {
      console.error('Failed to load usage metrics:', error);
    }
  };

  const generateNewKey = async () => {
    if (!newKeyName.trim()) {
      Alert.alert('Error', 'Please enter a key name');
      return;
    }

    if (!currentUser) return;

    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const newKey = await apiClient.post('/intelligence/api-keys', {
      //   userId: currentUser.id,
      //   name: newKeyName,
      //   tier: newKeyTier,
      // });
      
      const newKey: APIKey = {
        id: `key-${Date.now()}`,
        key: `sk_${newKeyTier}_${Math.random().toString(36).substring(2, 15)}`,
        userId: currentUser.id,
        name: newKeyName,
        tier: newKeyTier,
        status: 'active',
        callsUsed: 0,
        callsLimit: newKeyTier === 'free' ? 1000 : newKeyTier === 'professional' ? 10000 : 999999,
        resetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      };

      setApiKeys([...apiKeys, newKey]);
      setNewKeyName('');
      Alert.alert('Success', `API key "${newKeyName}" generated successfully!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate API key');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert('Copied!', 'API key copied to clipboard');
  };

  const toggleKeyVisibility = (keyId: string) => {
    setShowKeys(prev => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'free': return '#6b7280';
      case 'professional': return '#0ea5e9';
      case 'enterprise': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getTierLimits = (tier: string) => {
    switch (tier) {
      case 'free': return '1,000 calls/month';
      case 'professional': return '10,000 calls/month';
      case 'enterprise': return 'Unlimited calls';
      default: return 'Unknown';
    }
  };

  if (!currentUser) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center px-6">
        <Key size={64} color="#9ca3af" />
        <Text className="text-xl font-bold text-gray-900 mt-4 mb-2">Not Signed In</Text>
        <Text className="text-gray-600 text-center">
          Sign in to manage your API keys
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      {/* Tabs */}
      <View className="bg-white border-b border-gray-200">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4">
          <View className="flex-row gap-2 py-3">
            {[
              { id: 'keys', label: 'API Keys', icon: Key },
              { id: 'usage', label: 'Usage', icon: BarChart3 },
              { id: 'pricing', label: 'Pricing', icon: CreditCard },
              { id: 'docs', label: 'Docs', icon: Code },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-lg flex-row items-center gap-2 ${
                    isActive ? 'bg-primary-500' : 'bg-gray-100'
                  }`}
                >
                  <Icon size={18} color={isActive ? '#ffffff' : '#6b7280'} />
                  <Text className={`font-semibold ${isActive ? 'text-white' : 'text-gray-700'}`}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* API Keys Tab */}
        {activeTab === 'keys' && (
          <View className="p-4 space-y-4">
            {/* Generate New Key */}
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <Text className="text-lg font-bold text-gray-900 mb-4">Generate New API Key</Text>
              
              <View className="space-y-3">
                <View>
                  <Text className="text-sm font-semibold text-gray-700 mb-1">Key Name</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                    value={newKeyName}
                    onChangeText={setNewKeyName}
                    placeholder="e.g., Production Key"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-gray-700 mb-1">Tier</Text>
                  <View className="flex-row gap-2">
                    {(['free', 'professional', 'enterprise'] as const).map((tier) => (
                      <TouchableOpacity
                        key={tier}
                        onPress={() => setNewKeyTier(tier)}
                        className={`flex-1 py-3 rounded-lg border-2 ${
                          newKeyTier === tier
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        <Text className={`text-center font-semibold capitalize ${
                          newKeyTier === tier ? 'text-primary-700' : 'text-gray-700'
                        }`}>
                          {tier}
                        </Text>
                        <Text className="text-xs text-center text-gray-500 mt-1">
                          {getTierLimits(tier)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={generateNewKey}
                  disabled={loading || !newKeyName.trim()}
                  className="bg-primary-500 rounded-lg py-4 items-center"
                >
                  {loading ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text className="text-white font-semibold text-base">Generate API Key</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Existing Keys */}
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <Text className="text-lg font-bold text-gray-900 mb-4">Your API Keys</Text>

              {apiKeys.length === 0 ? (
                <View className="items-center py-8">
                  <Key size={48} color="#9ca3af" />
                  <Text className="text-gray-600 mt-4 text-center">No API keys yet</Text>
                  <Text className="text-sm text-gray-500 mt-1 text-center">
                    Generate your first API key to get started
                  </Text>
                </View>
              ) : (
                <View className="space-y-3">
                  {apiKeys.map((apiKey) => (
                    <View key={apiKey.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <View className="flex-row items-center justify-between mb-3">
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-gray-900">{apiKey.name}</Text>
                          <View className="flex-row items-center gap-2 mt-1">
                            <View
                              className="px-2 py-1 rounded"
                              style={{ backgroundColor: `${getTierColor(apiKey.tier)}20` }}
                            >
                              <Text
                                className="text-xs font-semibold capitalize"
                                style={{ color: getTierColor(apiKey.tier) }}
                              >
                                {apiKey.tier}
                              </Text>
                            </View>
                            <View className={`px-2 py-1 rounded ${
                              apiKey.status === 'active' ? 'bg-green-100' : 'bg-gray-100'
                            }`}>
                              <Text className={`text-xs font-semibold ${
                                apiKey.status === 'active' ? 'text-green-700' : 'text-gray-700'
                              }`}>
                                {apiKey.status}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>

                      <View className="mb-3">
                        <Text className="text-xs text-gray-500 mb-1">API Key</Text>
                        <View className="flex-row gap-2">
                          <View className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2">
                            <Text className="text-sm font-mono text-gray-900" numberOfLines={1}>
                              {showKeys[apiKey.id] ? apiKey.key : '•'.repeat(20)}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => toggleKeyVisibility(apiKey.id)}
                            className="bg-gray-200 px-3 py-2 rounded-lg"
                          >
                            {showKeys[apiKey.id] ? (
                              <EyeOff size={20} color="#6b7280" />
                            ) : (
                              <Eye size={20} color="#6b7280" />
                            )}
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => copyToClipboard(apiKey.key)}
                            className="bg-primary-500 px-3 py-2 rounded-lg"
                          >
                            <Copy size={20} color="#ffffff" />
                          </TouchableOpacity>
                        </View>
                      </View>

                      <View className="pt-3 border-t border-gray-200">
                        <View className="flex-row items-center justify-between mb-2">
                          <Text className="text-xs text-gray-500">Usage</Text>
                          <Text className="text-xs font-semibold text-gray-900">
                            {apiKey.callsUsed.toLocaleString()} / {apiKey.callsLimit.toLocaleString()}
                          </Text>
                        </View>
                        <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${(apiKey.callsUsed / apiKey.callsLimit) * 100}%`,
                              backgroundColor: getTierColor(apiKey.tier),
                            }}
                          />
                        </View>
                        <Text className="text-xs text-gray-500 mt-1">
                          Resets {new Date(apiKey.resetDate).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        {/* Usage Tab */}
        {activeTab === 'usage' && usageMetrics && (
          <View className="p-4 space-y-4">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <Text className="text-lg font-bold text-gray-900 mb-4">Usage Overview</Text>
              
              <View className="space-y-4">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-gray-700">Total Calls This Month</Text>
                  <Text className="text-2xl font-bold text-gray-900">
                    {usageMetrics.callsThisMonth?.toLocaleString() || 0}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-gray-700">Calls Remaining</Text>
                  <Text className="text-xl font-semibold text-primary-600">
                    {usageMetrics.callsRemaining?.toLocaleString() || 0}
                  </Text>
                </View>
              </View>
            </View>

            {usageMetrics.topEndpoints && (
              <View className="bg-white rounded-xl p-4 border border-gray-200">
                <Text className="text-lg font-bold text-gray-900 mb-4">Top Endpoints</Text>
                <View className="space-y-3">
                  {usageMetrics.topEndpoints.map((endpoint: any, index: number) => (
                    <View key={index} className="flex-row items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <Text className="text-sm text-gray-700 flex-1" numberOfLines={1}>
                        {endpoint.endpoint}
                      </Text>
                      <Text className="text-sm font-semibold text-gray-900">
                        {endpoint.calls.toLocaleString()} calls
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {/* Pricing Tab */}
        {activeTab === 'pricing' && (
          <View className="p-4 space-y-4">
            {[
              {
                name: 'Starter',
                price: 0,
                calls: 1000,
                features: [
                  '1,000 API calls/month',
                  'Basic endpoints only',
                  'Email support',
                  'Standard rate limits',
                ],
              },
              {
                name: 'Professional',
                price: 49,
                calls: 10000,
                features: [
                  '10,000 API calls/month',
                  'All standard endpoints',
                  'Priority email support',
                  'Webhooks included',
                  'Higher rate limits',
                ],
                popular: true,
              },
              {
                name: 'Enterprise',
                price: 209,
                calls: null,
                features: [
                  'Unlimited API calls',
                  'Capital Intelligence APIs',
                  'Priority support',
                  'Custom integrations',
                  'Dedicated account manager',
                  'SLA guarantee',
                ],
              },
            ].map((plan) => (
              <View
                key={plan.name}
                className={`bg-white rounded-xl p-4 border-2 ${
                  plan.popular ? 'border-primary-500' : 'border-gray-200'
                }`}
              >
                {plan.popular && (
                  <View className="bg-primary-500 px-3 py-1 rounded-full self-start mb-3">
                    <Text className="text-xs font-semibold text-white">POPULAR</Text>
                  </View>
                )}
                <Text className="text-xl font-bold text-gray-900 mb-1">{plan.name}</Text>
                <View className="flex-row items-baseline mb-4">
                  <Text className="text-3xl font-bold text-gray-900">${plan.price}</Text>
                  <Text className="text-gray-600 ml-1">/month</Text>
                </View>
                <Text className="text-sm text-gray-600 mb-4">
                  {plan.calls ? `${plan.calls.toLocaleString()} calls/month` : 'Unlimited calls'}
                </Text>
                <View className="space-y-2 mb-4">
                  {plan.features.map((feature, index) => (
                    <View key={index} className="flex-row items-center">
                      <CheckCircle size={16} color="#10b981" fill="#10b981" />
                      <Text className="text-sm text-gray-700 ml-2">{feature}</Text>
                    </View>
                  ))}
                </View>
                <TouchableOpacity
                  className={`py-3 rounded-lg items-center ${
                    plan.popular ? 'bg-primary-500' : 'bg-gray-200'
                  }`}
                >
                  <Text className={`font-semibold ${
                    plan.popular ? 'text-white' : 'text-gray-900'
                  }`}>
                    {plan.price === 0 ? 'Get Started' : 'Subscribe'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Docs Tab */}
        {activeTab === 'docs' && (
          <View className="p-4 space-y-4">
            <View className="bg-white rounded-xl p-4 border border-gray-200">
              <Text className="text-lg font-bold text-gray-900 mb-4">API Documentation</Text>
              <Text className="text-sm text-gray-600 mb-4">
                Full API documentation is available on the web platform. Key endpoints:
              </Text>
              
              <View className="space-y-3">
                {[
                  { method: 'POST', endpoint: '/api/v1/job-scope', desc: 'AI-powered job analysis' },
                  { method: 'POST', endpoint: '/api/v1/instant-quote', desc: 'Real-time pricing estimates' },
                  { method: 'POST', endpoint: '/api/v1/contractor-match', desc: 'Intelligent contractor matching' },
                  { method: 'GET', endpoint: '/api/v1/demand-heatmap', desc: 'Market demand visualization' },
                ].map((api, index) => (
                  <View key={index} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <View className="flex-row items-center gap-2 mb-1">
                      <View className={`px-2 py-1 rounded ${
                        api.method === 'GET' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        <Text className={`text-xs font-semibold ${
                          api.method === 'GET' ? 'text-blue-700' : 'text-green-700'
                        }`}>
                          {api.method}
                        </Text>
                      </View>
                      <Text className="text-sm font-mono text-gray-900 flex-1" numberOfLines={1}>
                        {api.endpoint}
                      </Text>
                    </View>
                    <Text className="text-xs text-gray-600">{api.desc}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                className="mt-4 bg-primary-500 py-3 rounded-lg items-center"
                onPress={() => {
                  // Open web docs
                  Alert.alert('Documentation', 'Full documentation available at fairtradeworker.com/api/docs');
                }}
              >
                <Text className="text-white font-semibold">View Full Documentation</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

