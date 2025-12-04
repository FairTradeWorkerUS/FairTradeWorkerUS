// Warranty Screen
// Mobile version of WarrantySection component

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Shield,
  CheckCircle,
  Clock,
  Home,
  Zap,
  Wrench,
  Hammer,
  Phone,
  ArrowRight,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';

export default function WarrantyScreen() {
  const navigation = useNavigation();
  const { user: currentUser } = useAuth();

  const warrantyTiers = [
    {
      name: 'Basic Warranty',
      price: 0,
      duration: '1 Year',
      description: 'Essential protection for your investment',
      features: [
        'Workmanship guarantee',
        'Material defects covered',
        '30-day callback service',
        'Email support',
      ],
      color: '#6b7280',
      popular: true,
    },
    {
      name: 'Extended Warranty',
      price: 239,
      duration: '2 Years',
      description: 'Comprehensive coverage for peace of mind',
      features: [
        'Everything in Basic',
        'Extended 2-year coverage',
        'Priority service response',
        'Annual inspection included',
        'Phone support',
      ],
      color: '#0ea5e9',
      popular: false,
    },
    {
      name: 'Premium Warranty',
      price: 439,
      duration: '3 Years',
      description: 'Maximum protection for your investment',
      features: [
        'Everything in Extended',
        'Full 3-year coverage',
        '24/7 emergency support',
        'Bi-annual inspections',
        'Transferable warranty',
        'Dedicated warranty manager',
      ],
      color: '#10b981',
      popular: false,
    },
  ];

  const coveredServices = [
    { icon: Home, name: 'Roofing', desc: 'Leaks, shingle damage, structural issues' },
    { icon: Zap, name: 'Electrical', desc: 'Wiring, fixtures, circuit problems' },
    { icon: Wrench, name: 'Plumbing', desc: 'Pipes, fixtures, drainage systems' },
    { icon: Hammer, name: 'General Repairs', desc: 'Drywall, painting, carpentry work' },
  ];

  const handlePurchaseWarranty = (name: string, price: number) => {
    Alert.alert(
      'Add to Cart',
      `${name} - $${price}\nCoverage will begin upon job completion`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add to Cart', onPress: () => {
          // TODO: Add to cart logic
          Alert.alert('Success', `${name} added to cart`);
        }},
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['bottom']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <View className="items-center mb-4">
            <View className="w-16 h-16 bg-primary-100 rounded-2xl items-center justify-center mb-3">
              <Shield size={32} color="#0ea5e9" fill="#0ea5e9" />
            </View>
            <Text className="text-3xl font-bold text-gray-900 mb-2">Warranty Protection</Text>
            <Text className="text-gray-600 text-center">
              Choose warranty coverage for complete peace of mind on your home service projects.
            </Text>
          </View>
        </View>

        {/* Warranty Tiers */}
        <View className="p-4 space-y-4">
          {warrantyTiers.map((tier, index) => (
            <View
              key={tier.name}
              className={`bg-white rounded-xl p-4 border-2 ${
                tier.popular ? 'border-primary-500' : 'border-gray-200'
              }`}
            >
              {tier.popular && (
                <View className="bg-primary-500 px-3 py-1 rounded-full self-start mb-3">
                  <Text className="text-xs font-semibold text-white">MOST POPULAR</Text>
                </View>
              )}

              <View className="flex-row items-start mb-4">
                <View
                  className="w-12 h-12 rounded-xl items-center justify-center mr-3"
                  style={{ backgroundColor: `${tier.color}20` }}
                >
                  <Shield size={24} color={tier.color} fill={tier.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold text-gray-900">{tier.name}</Text>
                  <Text className="text-sm text-gray-600 mt-1">{tier.description}</Text>
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-3xl font-bold text-gray-900">${tier.price}</Text>
                <Text className="text-sm text-gray-600 mt-1">One-time payment</Text>
                <View className="flex-row items-center mt-2">
                  <Clock size={16} color="#6b7280" />
                  <Text className="text-sm text-gray-600 ml-1">{tier.duration} Coverage</Text>
                </View>
              </View>

              <View className="border-t border-gray-200 pt-4 mb-4">
                <View className="space-y-2">
                  {tier.features.map((feature, i) => (
                    <View key={i} className="flex-row items-start">
                      <CheckCircle size={18} color="#0ea5e9" fill="#0ea5e9" />
                      <Text className="text-sm text-gray-700 ml-2 flex-1">{feature}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                onPress={() => handlePurchaseWarranty(tier.name, tier.price)}
                className={`py-3 rounded-lg items-center ${
                  tier.popular ? 'bg-primary-500' : 'bg-gray-200'
                }`}
              >
                <Text className={`font-semibold text-base ${
                  tier.popular ? 'text-white' : 'text-gray-900'
                }`}>
                  Add to Cart
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Covered Services */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">What's Covered</Text>
            <View className="space-y-3">
              {coveredServices.map((service) => {
                const Icon = service.icon;
                return (
                  <View key={service.name} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <View className="flex-row items-center">
                      <View className="w-10 h-10 bg-primary-100 rounded-lg items-center justify-center mr-3">
                        <Icon size={20} color="#0ea5e9" />
                      </View>
                      <View className="flex-1">
                        <Text className="font-semibold text-gray-900">{service.name}</Text>
                        <Text className="text-xs text-gray-600 mt-1">{service.desc}</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* How It Works */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-xl p-4 border border-gray-200">
            <Text className="text-lg font-bold text-gray-900 mb-4">How Warranties Work</Text>
            <View className="space-y-4">
              {[
                {
                  step: '1',
                  title: 'Coverage Begins',
                  desc: 'Your warranty activates immediately upon job completion and inspection',
                },
                {
                  step: '2',
                  title: 'Issue Arises',
                  desc: 'If you experience any covered issues, contact our warranty team',
                },
                {
                  step: '3',
                  title: 'Quick Resolution',
                  desc: 'We dispatch a qualified contractor to fix the issue at no cost to you',
                },
              ].map((item) => (
                <View key={item.step} className="flex-row items-start">
                  <View className="w-8 h-8 bg-primary-500 rounded-full items-center justify-center mr-3">
                    <Text className="text-white font-bold">{item.step}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900 mb-1">{item.title}</Text>
                    <Text className="text-sm text-gray-600">{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* File a Claim */}
        <View className="px-4 mb-6">
          <View className="bg-primary-50 rounded-xl p-4 border-2 border-primary-200">
            <View className="flex-row items-center mb-3">
              <Phone size={20} color="#0ea5e9" fill="#0ea5e9" />
              <Text className="text-lg font-bold text-gray-900 ml-2">Need Help?</Text>
            </View>
            <Text className="text-sm text-gray-600 mb-4">
              Our warranty team is available 24/7 for Extended and Premium warranty holders
            </Text>
            <View className="space-y-2 mb-4">
              <View className="flex-row items-center">
                <Phone size={16} color="#0ea5e9" />
                <Text className="text-sm font-semibold text-gray-900 ml-2">1-800-WARRANTY</Text>
              </View>
              <View className="flex-row items-center">
                <Zap size={16} color="#0ea5e9" />
                <Text className="text-sm text-gray-600 ml-2">warranty@fairtradeworker.com</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                (navigation as any).navigate('FileAClaim');
              }}
              className="bg-white border-2 border-primary-500 py-3 rounded-lg items-center"
            >
              <Text className="text-primary-700 font-semibold">File a Claim</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

