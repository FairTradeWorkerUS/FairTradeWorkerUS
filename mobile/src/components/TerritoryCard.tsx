// Mobile Territory Card Component
// Comprehensive information display matching web design

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { 
  MapPin, Users, TrendingUp, Lock, CheckCircle, DollarSign, 
  Target, Calculator, Info, Trophy, Star, Zap, TrendingDown
} from 'lucide-react-native';
import type { Territory } from '@/types';

interface TerritoryCardProps {
  territory: Territory;
  onPress: () => void;
  isSelected?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export function TerritoryCard({ 
  territory, 
  onPress, 
  isSelected = false,
  isExpanded = false,
  onToggleExpand
}: TerritoryCardProps) {
  const isClaimed = !!territory.operatorId;
  const monthlyRevenue = territory.stats?.monthlyRevenue || 0;
  const activeJobs = territory.stats?.totalJobs || 0;
  const contractors = territory.stats?.activeContractors || 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        isSelected && styles.selectedCard,
        isClaimed && styles.claimedCard
      ]}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1 pr-3">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
              {territory.name}
            </Text>
            <View style={[
              styles.statusBadge,
              isClaimed ? styles.claimedBadge : styles.availableBadge
            ]}>
              {isClaimed ? (
                <View className="flex-row items-center">
                  <Lock size={12} color="#ef4444" />
                  <Text className="text-red-700 text-xs font-semibold ml-1">Claimed</Text>
                </View>
              ) : (
                <View className="flex-row items-center">
                  <CheckCircle size={12} color="#22c55e" />
                  <Text className="text-green-700 text-xs font-semibold ml-1">Available</Text>
                </View>
              )}
            </View>
          </View>
          <View className="flex-row items-center mb-2">
            <MapPin size={14} color="#6b7280" />
            <Text className="text-sm text-gray-600 ml-1">
              {territory.zipCodes?.slice(0, 3).join(', ') || 'No zip codes'}
              {territory.zipCodes && territory.zipCodes.length > 3 && ` +${territory.zipCodes.length - 3} more`}
            </Text>
          </View>
        </View>
      </View>

      {/* Key Metrics Grid */}
      <View className="flex-row flex-wrap -m-1 mb-3">
        <View className="w-1/2 p-1">
          <View className="bg-blue-50 rounded-lg p-3">
            <View className="flex-row items-center mb-1">
              <Users size={16} color="#3b82f6" />
              <Text className="text-xs text-gray-600 ml-1">Population</Text>
            </View>
            <Text className="text-base font-bold text-gray-900">
              {territory.stats?.population ? formatNumber(territory.stats.population) : 'N/A'}
            </Text>
          </View>
        </View>

        <View className="w-1/2 p-1">
          <View className="bg-green-50 rounded-lg p-3">
            <View className="flex-row items-center mb-1">
              <DollarSign size={16} color="#22c55e" />
              <Text className="text-xs text-gray-600 ml-1">Revenue</Text>
            </View>
            <Text className="text-base font-bold text-gray-900">
              ${(monthlyRevenue / 1000).toFixed(1)}k
            </Text>
          </View>
        </View>

        <View className="w-1/2 p-1">
          <View className="bg-purple-50 rounded-lg p-3">
            <View className="flex-row items-center mb-1">
              <Target size={16} color="#8b5cf6" />
              <Text className="text-xs text-gray-600 ml-1">Jobs</Text>
            </View>
            <Text className="text-base font-bold text-gray-900">{activeJobs}</Text>
          </View>
        </View>

        <View className="w-1/2 p-1">
          <View className="bg-orange-50 rounded-lg p-3">
            <View className="flex-row items-center mb-1">
              <Calculator size={16} color="#f97316" />
              <Text className="text-xs text-gray-600 ml-1">Contractors</Text>
            </View>
            <Text className="text-base font-bold text-gray-900">{contractors}</Text>
          </View>
        </View>
      </View>

      {/* Expanded Details */}
      {isExpanded && (
        <View className="mt-3 pt-3 border-t border-gray-200 space-y-2">
          {territory.stats?.medianIncome && (
            <View className="flex-row justify-between">
              <Text className="text-xs text-gray-600">Median Income</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {formatCurrency(territory.stats.medianIncome)}
              </Text>
            </View>
          )}
          {territory.stats?.growthRate !== undefined && (
            <View className="flex-row justify-between">
              <Text className="text-xs text-gray-600">Growth Rate</Text>
              <View className="flex-row items-center">
                {territory.stats.growthRate > 0 ? (
                  <TrendingUp size={14} color="#22c55e" />
                ) : (
                  <TrendingDown size={14} color="#ef4444" />
                )}
                <Text className="text-sm font-semibold text-gray-900 ml-1">
                  {territory.stats.growthRate}%
                </Text>
              </View>
            </View>
          )}
          {territory.stats?.marketPotential && (
            <View className="flex-row justify-between">
              <Text className="text-xs text-gray-600">Market Potential</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {formatCurrency(territory.stats.marketPotential)}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Actions */}
      <View className="flex-row gap-2 mt-3">
        {onToggleExpand && (
          <TouchableOpacity
            onPress={onToggleExpand}
            className="flex-1 py-2 px-4 rounded-lg bg-gray-100 items-center"
          >
            <View className="flex-row items-center">
              <Info size={16} color="#6b7280" />
              <Text className="text-gray-700 font-semibold ml-1">
                {isExpanded ? 'Less' : 'More'} Info
              </Text>
            </View>
          </TouchableOpacity>
        )}
        {!isClaimed && (
          <TouchableOpacity
            onPress={onPress}
            className="flex-1 py-2 px-4 rounded-lg bg-blue-500 items-center"
          >
            <View className="flex-row items-center">
              <Trophy size={16} color="#ffffff" />
              <Text className="text-white font-semibold ml-1">Claim</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Status Footer */}
      {isClaimed ? (
        <View className="bg-red-50 rounded-lg p-2 border border-red-200 mt-2">
          <Text className="text-red-700 text-xs text-center">
            This territory has been claimed
          </Text>
        </View>
      ) : (
        <View className="bg-green-50 rounded-lg p-2 border border-green-200 mt-2">
          <Text className="text-green-700 text-xs font-semibold text-center">
            Available to Claim • First Priority Available
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  selectedCard: {
    borderColor: '#0ea5e9',
    borderWidth: 2,
    backgroundColor: '#eff6ff',
  },
  claimedCard: {
    borderColor: '#ef4444',
    borderWidth: 1,
    opacity: 0.8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  availableBadge: {
    backgroundColor: '#dcfce7',
  },
  claimedBadge: {
    backgroundColor: '#fee2e2',
  },
});
