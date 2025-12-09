import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, RefreshControl, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Package, Plus, Pencil, Trash, AlertCircle, CheckCircle, Clock, DollarSign, TrendingDown, TrendingUp, Search, SlidersHorizontal, Download, Upload, ChartBar } from 'lucide-react-native';
import { ActionCard } from '../components/ActionCard';
import { PushableButton } from '../components/PushableButton';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  unitPrice: number;
  totalValue: number;
  supplier: string;
  location: string;
  lastRestocked: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'on-order';
}

export default function InventoryManagementScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [items, setItems] = useState<InventoryItem[]>([
    {
      id: '1',
      name: '2x4 Lumber (8ft)',
      sku: 'LUM-2X4-8',
      category: 'Lumber',
      quantity: 150,
      minStock: 100,
      maxStock: 500,
      unitPrice: 3.50,
      totalValue: 525,
      supplier: 'Home Depot',
      location: 'Warehouse A',
      lastRestocked: '2025-01-15',
      status: 'in-stock',
    },
    {
      id: '2',
      name: 'Drywall Sheets (4x8)',
      sku: 'DW-4X8-STD',
      category: 'Drywall',
      quantity: 45,
      minStock: 50,
      maxStock: 200,
      unitPrice: 12.99,
      totalValue: 584.55,
      supplier: 'Lowe\'s',
      location: 'Warehouse A',
      lastRestocked: '2025-01-10',
      status: 'low-stock',
    },
    {
      id: '3',
      name: 'Paint - White (1 Gallon)',
      sku: 'PNT-WHT-1GL',
      category: 'Paint',
      quantity: 0,
      minStock: 20,
      maxStock: 100,
      unitPrice: 35.99,
      totalValue: 0,
      supplier: 'Sherwin-Williams',
      location: 'Warehouse B',
      lastRestocked: '2025-01-05',
      status: 'out-of-stock',
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-stock':
        return '#10b981';
      case 'low-stock':
        return '#f59e0b';
      case 'out-of-stock':
        return '#ef4444';
      case 'on-order':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in-stock':
        return CheckCircle;
      case 'low-stock':
      case 'out-of-stock':
        return AlertCircle;
      case 'on-order':
        return Clock;
      default:
        return Package;
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalValue = items.reduce((sum, item) => sum + item.totalValue, 0);
  const lowStockCount = items.filter(item => item.status === 'low-stock' || item.status === 'out-of-stock').length;
  const categories = Array.from(new Set(items.map(item => item.category)));

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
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
                Inventory
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Manage materials and supplies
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
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Value</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                ${totalValue.toFixed(2)}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Low Stock</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {lowStockCount}
              </Text>
            </View>
            <View className={`flex-1 rounded-xl p-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Items</Text>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {items.length}
              </Text>
            </View>
          </View>

          {/* Search */}
          <View className={`flex-row items-center rounded-xl px-3 py-2 mb-2 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <Search size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
            <TextInput
              className={`flex-1 ml-2 ${isDark ? 'text-white' : 'text-gray-900'}`}
              placeholder="Search inventory..."
              placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Filters */}
        <View className={`px-4 py-2 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
            <TouchableOpacity
              className={`px-4 py-2 rounded-full ${filterCategory === 'all' ? (isDark ? 'bg-blue-600' : 'bg-blue-500') : (isDark ? 'bg-gray-800' : 'bg-gray-100')}`}
              onPress={() => setFilterCategory('all')}
            >
              <Text className={`text-sm font-medium ${filterCategory === 'all' ? 'text-white' : (isDark ? 'text-gray-300' : 'text-gray-700')}`}>
                All Categories
              </Text>
            </TouchableOpacity>
            {categories.map(category => (
              <TouchableOpacity
                key={category}
                className={`px-4 py-2 rounded-full ${filterCategory === category ? (isDark ? 'bg-blue-600' : 'bg-blue-500') : (isDark ? 'bg-gray-800' : 'bg-gray-100')}`}
                onPress={() => setFilterCategory(category)}
              >
                <Text className={`text-sm font-medium ${filterCategory === category ? 'text-white' : (isDark ? 'text-gray-300' : 'text-gray-700')}`}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Inventory Items */}
        <View className="px-4 py-2">
          {filteredItems.map(item => {
            const StatusIcon = getStatusIcon(item.status);
            const stockPercentage = item.maxStock > 0 ? (item.quantity / item.maxStock) * 100 : 0;
            
            return (
              <TouchableOpacity
                key={item.id}
                className={`rounded-xl p-4 mb-3 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
                activeOpacity={0.7}
              >
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1">
                    <Text className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {item.name}
                    </Text>
                    <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      SKU: {item.sku}
                    </Text>
                  </View>
                  <View className={`px-3 py-1 rounded-full flex-row items-center`} style={{ backgroundColor: getStatusColor(item.status) + '20' }}>
                    <StatusIcon size={14} color={getStatusColor(item.status)} />
                    <Text className={`text-xs font-medium ml-1`} style={{ color: getStatusColor(item.status) }}>
                      {item.status.replace('-', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center justify-between mt-3">
                  <View className="flex-1">
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Quantity: {item.quantity} / {item.maxStock}
                      </Text>
                      <Text className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        ${item.totalValue.toFixed(2)}
                      </Text>
                    </View>
                    <View className={`h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <View
                        className="h-2 rounded-full"
                        style={{
                          width: `${Math.min(stockPercentage, 100)}%`,
                          backgroundColor: getStatusColor(item.status),
                        }}
                      />
                    </View>
                  </View>
                </View>

                <View className="flex-row items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: isDark ? '#374151' : '#e5e7eb' }}>
                  <View>
                    <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      {item.location} • {item.supplier}
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      Last restocked: {item.lastRestocked}
                    </Text>
                  </View>
                  <View className="flex-row gap-2">
                    <TouchableOpacity className={`p-2 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                      <Pencil size={16} color={isDark ? '#fff' : '#000'} />
                    </TouchableOpacity>
                    <TouchableOpacity className={`p-2 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                      <Trash size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {filteredItems.length === 0 && (
          <View className="items-center justify-center py-12">
            <Package size={48} color={isDark ? '#6b7280' : '#9ca3af'} />
            <Text className={`text-lg font-semibold mt-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              No items found
            </Text>
            <Text className={`text-sm mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              Try adjusting your search or filters
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

