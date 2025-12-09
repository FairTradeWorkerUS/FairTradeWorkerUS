import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, RefreshControl, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Calculator, FileText, CheckCircle, Info, Receipt, Building, Car, Wrench, Shield, GraduationCap, Phone, Monitor, TrendingUp, TrendingDown } from 'lucide-react-native';
import { ActionCard } from '../components/ActionCard';
import { PushableButton } from '../components/PushableButton';

interface Deduction {
  id: string;
  category: string;
  name: string;
  description: string;
  amount: number;
  icon: any;
  maxAmount?: number;
}

export default function TaxHelperScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = useState(false);
  const [grossIncome, setGrossIncome] = useState('0');
  const [deductions, setDeductions] = useState<Deduction[]>([
    {
      id: '1',
      category: 'Business Expenses',
      name: 'Materials & Supplies',
      description: 'Cost of materials and supplies used in your business',
      amount: 0,
      icon: Building,
    },
    {
      id: '2',
      category: 'Business Expenses',
      name: 'Tools & Equipment',
      description: 'Tools, equipment, and machinery purchases',
      amount: 0,
      icon: Wrench,
    },
    {
      id: '3',
      category: 'Vehicle',
      name: 'Vehicle Expenses',
      description: 'Gas, maintenance, repairs, and depreciation',
      amount: 0,
      icon: Car,
    },
    {
      id: '4',
      category: 'Professional',
      name: 'Licenses & Certifications',
      description: 'Professional licenses, certifications, and training',
      amount: 0,
      icon: GraduationCap,
    },
    {
      id: '5',
      category: 'Business Expenses',
      name: 'Insurance Premiums',
      description: 'Business insurance, liability, and health insurance',
      amount: 0,
      icon: Shield,
    },
    {
      id: '6',
      category: 'Business Expenses',
      name: 'Phone & Internet',
      description: 'Business phone and internet expenses',
      amount: 0,
      icon: Phone,
    },
    {
      id: '7',
      category: 'Business Expenses',
      name: 'Software & Technology',
      description: 'Business software, apps, and technology tools',
      amount: 0,
      icon: Monitor,
    },
  ]);

  const updateDeduction = (id: string, amount: number) => {
    setDeductions(deductions.map(ded =>
      ded.id === id ? { ...ded, amount } : ded
    ));
  };

  const totalDeductions = deductions.reduce((sum, ded) => sum + ded.amount, 0);
  const grossIncomeNum = parseFloat(grossIncome) || 0;
  const taxableIncome = Math.max(0, grossIncomeNum - totalDeductions);
  const estimatedTax = taxableIncome * 0.15; // Simplified 15% rate
  const savings = totalDeductions * 0.15;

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
                Tax Helper
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Calculate deductions and estimate taxes
              </Text>
            </View>
            <TouchableOpacity
              className={`w-12 h-12 rounded-full items-center justify-center ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}
            >
              <Info size={24} color={isDark ? '#fff' : '#000'} />
            </TouchableOpacity>
          </View>

          {/* Income Input */}
          <View className={`rounded-xl p-4 mb-4 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Gross Income
            </Text>
            <View className="flex-row items-center">
              <Text className={`text-2xl mr-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>$</Text>
              <TextInput
                className={`flex-1 text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}
                placeholder="0"
                placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
                value={grossIncome}
                onChangeText={setGrossIncome}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Summary Cards */}
          <View className="flex-row gap-2 mb-4">
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Deductions</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                ${totalDeductions.toFixed(2)}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Tax Savings</Text>
              <Text className={`text-xl font-bold text-green-500`}>
                ${savings.toFixed(2)}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-2 mb-4">
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Taxable Income</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                ${taxableIncome.toFixed(2)}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Est. Tax (15%)</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                ${estimatedTax.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Deductions */}
        <View className="px-4 py-2">
          <Text className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Business Deductions
          </Text>

          {deductions.map(deduction => {
            const Icon = deduction.icon;
            return (
              <View
                key={deduction.id}
                className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
              >
                <View className="flex-row items-start mb-3">
                  <View className={`w-10 h-10 rounded-lg items-center justify-center mr-3`} style={{ backgroundColor: '#3b82f6' + '20' }}>
                    <Icon size={20} color="#3b82f6" />
                  </View>
                  <View className="flex-1">
                    <Text className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {deduction.name}
                    </Text>
                    <Text className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {deduction.description}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center">
                  <Text className={`text-sm mr-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>$</Text>
                  <TextInput
                    className={`flex-1 text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}
                    placeholder="0.00"
                    placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
                    value={deduction.amount > 0 ? deduction.amount.toString() : ''}
                    onChangeText={(text) => {
                      const value = parseFloat(text) || 0;
                      updateDeduction(deduction.id, value);
                    }}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Info Card */}
        <View className={`mx-4 mb-4 rounded-xl p-4 ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
          <View className="flex-row items-start">
            <Info size={20} color="#3b82f6" />
            <View className="flex-1 ml-3">
              <Text className={`text-sm font-semibold mb-1 ${isDark ? 'text-blue-300' : 'text-blue-900'}`}>
                Tax Information
              </Text>
              <Text className={`text-xs ${isDark ? 'text-blue-200' : 'text-blue-800'}`}>
                This is a simplified estimate. Consult with a tax professional for accurate calculations. 
                Deductions may vary based on your specific situation and local tax laws.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

