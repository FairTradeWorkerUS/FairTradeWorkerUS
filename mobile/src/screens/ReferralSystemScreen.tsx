// Referral System Screen
// Mobile version of ReferralSystem component

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Gift,
  Share2,
  Copy,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  Pizza,
  MapPin,
  Mail,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@fairtradeworker/shared';
import { DeliveryAddressForm } from '@/components/DeliveryAddressForm';
import type { Referral, User } from '@/types';
import { Share, Clipboard } from 'react-native';

export default function ReferralSystemScreen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    loadReferrals();
    checkAddressStatus();
  }, [currentUser]);

  const checkAddressStatus = () => {
    if (currentUser && (!currentUser.delivery_address || !currentUser.delivery_address_verified)) {
      setShowAddressForm(true);
    }
  };

  const loadReferrals = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await apiClient.get<Referral[]>(`/referrals?referrer_id=${currentUser.id}`);
      // setReferrals(response);
      
      // Mock data for now
      setReferrals([
        {
          id: 'ref-1',
          referrerId: currentUser.id,
          refereeId: 'user-123',
          status: 'rewarded',
          reward: 50,
          rewardType: 'homeowner',
          pizzaSent: true,
          pizzaOrderId: 'DD-12345',
          createdAt: new Date('2024-01-15'),
          completedAt: new Date('2024-01-20'),
        },
        {
          id: 'ref-2',
          referrerId: currentUser.id,
          refereeId: 'user-456',
          status: 'completed',
          reward: 100,
          rewardType: 'contractor',
          pizzaSent: false,
          createdAt: new Date('2024-02-01'),
        },
      ]);
    } catch (error) {
      console.error('Failed to load referrals:', error);
      Alert.alert('Error', 'Failed to load referrals. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center px-6">
        <Gift size={64} color="#9ca3af" />
        <Text className="text-xl font-bold text-gray-900 mt-4 mb-2">Not Signed In</Text>
        <Text className="text-gray-600 text-center mb-6">
          Sign in to view your referral program
        </Text>
      </SafeAreaView>
    );
  }

  const referralCode = `FTW-${currentUser.id.slice(0, 8).toUpperCase()}`;
  const referralLink = `https://fairtradeworker.app/join?ref=${referralCode}`;

  const totalEarnings = referrals
    .filter((r) => r.status === 'rewarded')
    .reduce((sum, r) => sum + r.reward, 0);

  const pendingEarnings = referrals
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.reward, 0);

  const handleCopyCode = () => {
    Clipboard.setString(referralCode);
    Alert.alert('Copied!', 'Referral code copied to clipboard');
  };

  const handleCopyLink = () => {
    Clipboard.setString(referralLink);
    Alert.alert('Copied!', 'Referral link copied to clipboard');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join FairTradeWorker using my referral code: ${referralCode}\n${referralLink}`,
        title: 'FairTradeWorker Referral',
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const handleSendInvite = async () => {
    if (!email.trim() || sending) return;

    setSending(true);
    try {
      // TODO: Replace with actual API call
      // await apiClient.post('/referrals/invite', { email, referrerId: currentUser.id });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      Alert.alert('Success', `Invitation sent to ${email}!`);
      setEmail('');
    } catch (error) {
      Alert.alert('Error', 'Failed to send invitation');
    } finally {
      setSending(false);
    }
  };

  const stats = [
    {
      label: 'Total Referrals',
      value: referrals.length.toString(),
      icon: Users,
      color: '#0ea5e9',
    },
    {
      label: 'Total Earnings',
      value: `$${totalEarnings.toLocaleString()}`,
      icon: DollarSign,
      color: '#10b981',
    },
    {
      label: 'Pending Rewards',
      value: `$${pendingEarnings.toLocaleString()}`,
      icon: Clock,
      color: '#f59e0b',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <View className="flex-row items-center mb-2">
            <Gift size={28} color="#0ea5e9" />
            <Text className="text-2xl font-bold text-gray-900 ml-2">Referral Program</Text>
          </View>
          <Text className="text-gray-600">
            Earn rewards by inviting friends and contractors to FairTradeWorker
          </Text>
        </View>

        {/* Stats Cards */}
        <View className="px-4 py-4">
          <View className="flex-row gap-3">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <View key={stat.label} className="flex-1 bg-white rounded-xl p-4 border border-gray-200">
                  <View className="items-center mb-2">
                    <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                      <Icon size={24} color={stat.color} />
                    </View>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900 text-center mb-1">
                    {stat.value}
                  </Text>
                  <Text className="text-xs text-gray-600 text-center">{stat.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Referral Code Section */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-2">Your Referral Code</Text>
            <Text className="text-sm text-gray-600 mb-4">
              Share this code. When they complete their first job, you get cash + hot pizza delivered from any spot via DoorDash.
            </Text>

            <View className="space-y-3">
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-1">Referral Code</Text>
                <View className="flex-row gap-2">
                  <View className="flex-1 border border-gray-300 rounded-lg px-4 py-3 bg-gray-50">
                    <Text className="text-base font-mono text-gray-900">{referralCode}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleCopyCode}
                    className="bg-primary-500 px-4 py-3 rounded-lg"
                  >
                    <Copy size={20} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>

              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-1">Referral Link</Text>
                <View className="flex-row gap-2">
                  <View className="flex-1 border border-gray-300 rounded-lg px-4 py-3 bg-gray-50">
                    <Text className="text-sm text-gray-600" numberOfLines={1}>{referralLink}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleCopyLink}
                    className="bg-primary-500 px-4 py-3 rounded-lg"
                  >
                    <Copy size={20} color="#ffffff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleShare}
                    className="bg-green-500 px-4 py-3 rounded-lg"
                  >
                    <Share2 size={20} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Email Invite */}
              <View className="pt-2">
                <Text className="text-sm font-semibold text-gray-700 mb-2">Send Invitation by Email</Text>
                <View className="flex-row gap-2">
                  <TextInput
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-base"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="friend@example.com"
                    placeholderTextColor="#9ca3af"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={handleSendInvite}
                    disabled={!email.trim() || sending}
                    className="bg-primary-500 px-6 py-3 rounded-lg"
                  >
                    {sending ? (
                      <Text className="text-white font-semibold">...</Text>
                    ) : (
                      <Mail size={20} color="#ffffff" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Delivery Address Form */}
        {showAddressForm && (
          <View className="px-4 mb-4">
            <DeliveryAddressForm
              userId={currentUser.id}
              currentAddress={currentUser.delivery_address}
              onSave={() => {
                setShowAddressForm(false);
                loadReferrals();
              }}
            />
          </View>
        )}

        {/* Referral History */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">Referral History</Text>

            {referrals.length === 0 ? (
              <View className="items-center py-8">
                <Users size={48} color="#9ca3af" />
                <Text className="text-gray-600 mt-4 text-center">No referrals yet</Text>
                <Text className="text-sm text-gray-500 mt-1 text-center">
                  Start inviting friends to earn rewards!
                </Text>
              </View>
            ) : (
              <View className="space-y-3">
                {referrals.map((referral) => (
                  <View key={referral.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <View className="flex-row items-center mb-2">
                          {referral.status === 'rewarded' ? (
                            <CheckCircle size={20} color="#10b981" fill="#10b981" />
                          ) : referral.status === 'completed' ? (
                            <Clock size={20} color="#f59e0b" />
                          ) : (
                            <Clock size={20} color="#6b7280" />
                          )}
                          <Text className="text-base font-semibold text-gray-900 ml-2">
                            Referral #{referral.id.slice(0, 8)}
                            {referral.rewardType && (
                              <Text className="text-xs text-gray-500 ml-1">
                                ({referral.rewardType})
                              </Text>
                            )}
                          </Text>
                        </View>
                        <Text className="text-sm text-gray-600 mb-2">
                          {new Date(referral.createdAt).toLocaleDateString()}
                        </Text>
                        {referral.status === 'rewarded' && referral.pizzaSent && (
                          <View className="flex-row items-center mt-2">
                            <Pizza size={16} color="#10b981" fill="#10b981" />
                            <Text className="text-sm text-green-600 ml-1">Pizza sent!</Text>
                            {referral.pizzaOrderId && (
                              <TouchableOpacity
                                onPress={() => Linking.openURL(`https://www.doordash.com/orders/${referral.pizzaOrderId}`)}
                                className="ml-2"
                              >
                                <Text className="text-sm text-primary-500 underline">Track</Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        )}
                        {referral.status === 'completed' && !referral.pizzaSent && (
                          <View className="mt-2">
                            {referral.rewardType === 'contractor' ? (
                              <Text className="text-sm text-yellow-600 font-medium">
                                Your referral crushed it. $100 hitting your Stripe + large pepperoni en route.
                              </Text>
                            ) : (
                              <Text className="text-sm text-yellow-600 font-medium">
                                Friend fixed their sink? $50 credit loaded + medium pie incoming. Box has our shoutout.
                              </Text>
                            )}
                          </View>
                        )}
                      </View>
                      <View className="items-end">
                        <Text className="text-lg font-bold text-gray-900">
                          ${referral.reward.toLocaleString()}
                        </Text>
                        {referral.status === 'rewarded' && referral.rewardType === 'contractor' && (
                          <Text className="text-xs text-gray-500">+ large pizza</Text>
                        )}
                        {referral.status === 'rewarded' && referral.rewardType === 'homeowner' && (
                          <Text className="text-xs text-gray-500">+ medium pizza</Text>
                        )}
                        <View className={`px-3 py-1 rounded-full mt-2 ${
                          referral.status === 'rewarded'
                            ? 'bg-green-100'
                            : referral.status === 'completed'
                            ? 'bg-yellow-100'
                            : 'bg-gray-100'
                        }`}>
                          <Text className={`text-xs font-semibold ${
                            referral.status === 'rewarded'
                              ? 'text-green-700'
                              : referral.status === 'completed'
                              ? 'text-yellow-700'
                              : 'text-gray-700'
                          }`}>
                            {referral.status}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* How It Works */}
        <View className="px-4 mb-6">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">How It Works</Text>
            <View className="space-y-4">
              <View className="flex-row items-start">
                <View className="w-8 h-8 bg-primary-500 rounded-full items-center justify-center mr-3">
                  <Text className="text-white font-bold">1</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-gray-900 mb-1">Share Your Code</Text>
                  <Text className="text-sm text-gray-600">
                    Send your unique referral code or link to friends
                  </Text>
                </View>
              </View>
              <View className="flex-row items-start">
                <View className="w-8 h-8 bg-primary-500 rounded-full items-center justify-center mr-3">
                  <Text className="text-white font-bold">2</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-gray-900 mb-1">They Sign Up</Text>
                  <Text className="text-sm text-gray-600">
                    Your friend creates an account using your code
                  </Text>
                </View>
              </View>
              <View className="flex-row items-start">
                <View className="w-8 h-8 bg-primary-500 rounded-full items-center justify-center mr-3">
                  <Text className="text-white font-bold">3</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-gray-900 mb-1">Earn Rewards</Text>
                  <Text className="text-sm text-gray-600">
                    When they complete their first paid job:{'\n'}
                    • Contractor referral: $100 cash + $15 pizza{'\n'}
                    • Homeowner referral: $50 account credit + $15 pizza{'\n'}
                    <Text className="text-xs italic">All funded from the $20 platform fee. Zero budget needed.</Text>
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

