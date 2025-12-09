// Equipment Inventory Screen - Mobile
// Track tools, equipment, and maintenance

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Wrench, Plus, Pencil, Trash, CheckCircle, AlertCircle, Calendar, DollarSign, Tag, Search, Filter, MapPin } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Equipment {
  id: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  purchasePrice: number;
  currentValue: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  status: 'available' | 'in-use' | 'maintenance' | 'retired';
  location: string;
  nextMaintenance: string;
  warrantyExpiry?: string;
}

export default function EquipmentInventoryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const equipment: Equipment[] = [
    {
      id: '1',
      name: 'Power Drill Set',
      category: 'Power Tools',
      brand: 'DeWalt',
      model: 'DCD791',
      serialNumber: 'DW-2024-001',
      purchaseDate: '2024-06-15',
      purchasePrice: 289.99,
      currentValue: 220.00,
      condition: 'excellent',
      status: 'available',
      location: 'Main Truck',
      nextMaintenance: '2025-03-01',
    },
    {
      id: '2',
      name: 'Table Saw',
      category: 'Power Tools',
      brand: 'Bosch',
      model: '4100-09',
      serialNumber: 'BS-2023-045',
      purchaseDate: '2023-08-20',
      purchasePrice: 599.99,
      currentValue: 450.00,
      condition: 'good',
      status: 'in-use',
      location: 'Job Site - Austin',
      nextMaintenance: '2025-08-20',
      warrantyExpiry: '2026-08-20',
    },
    {
      id: '3',
      name: 'Pickup Truck',
      category: 'Vehicle',
      brand: 'Ford',
      model: 'F-150',
      serialNumber: 'VIN-2022-123',
      purchaseDate: '2022-03-10',
      purchasePrice: 35000,
      currentValue: 28000,
      condition: 'good',
      status: 'in-use',
      location: 'On Road',
      nextMaintenance: '2025-02-15',
    },
  ];

  const statuses = ['All', 'Available', 'In Use', 'Maintenance', 'Retired'];
  const categories = ['All', 'Power Tools', 'Hand Tools', 'Vehicle', 'Safety Equipment', 'Other'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#10b981';
      case 'in-use': return '#3b82f6';
      case 'maintenance': return '#f59e0b';
      case 'retired': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'excellent': return '#10b981';
      case 'good': return '#3b82f6';
      case 'fair': return '#f59e0b';
      case 'poor': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const filteredEquipment = equipment.filter(item => {
    if (filterStatus !== 'all' && item.status !== filterStatus.toLowerCase().replace(' ', '-')) return false;
    if (filterCategory !== 'all' && item.category !== filterCategory) return false;
    return true;
  });

  const totalValue = equipment.reduce((sum, item) => sum + item.currentValue, 0);
  const itemsNeedingMaintenance = equipment.filter(item => {
    const nextMaintenance = new Date(item.nextMaintenance);
    const today = new Date();
    const daysUntil = Math.ceil((nextMaintenance.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30;
  }).length;

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Wrench size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Equipment Inventory</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Track tools and equipment
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Wrench size={24} color="#0ea5e9" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>{equipment.length}</Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Items</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <DollarSign size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${(totalValue / 1000).toFixed(0)}K
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Value</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <AlertCircle size={24} color="#f59e0b" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {itemsNeedingMaintenance}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Needs Maintenance</Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Status</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status === 'All' ? 'all' : status.toLowerCase().replace(' ', '-'))}
                style={[
                  styles.filterChip,
                  filterStatus === (status === 'All' ? 'all' : status.toLowerCase().replace(' ', '-')) && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterStatus === (status === 'All' ? 'all' : status.toLowerCase().replace(' ', '-')) && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Equipment List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredEquipment.length} Items
          </Text>
          {filteredEquipment.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.equipmentCard, isDark && styles.equipmentCardDark]}
            >
              <View style={styles.equipmentHeader}>
                <View style={styles.equipmentInfo}>
                  <View style={styles.equipmentTitleRow}>
                    <Text style={[styles.equipmentName, isDark && styles.equipmentNameDark]}>
                      {item.name}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(item.status) + '20' },
                      ]}
                    >
                      <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {item.status.replace('-', ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.equipmentBrand, isDark && styles.equipmentBrandDark]}>
                    {item.brand} {item.model}
                  </Text>
                  <View style={styles.equipmentMeta}>
                    <Tag size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.equipmentCategory, isDark && styles.equipmentCategoryDark]}>
                      {item.category}
                    </Text>
                    <MapPin size={14} color={isDark ? '#9ca3af' : '#6b7280'} style={styles.metaIcon} />
                    <Text style={[styles.equipmentLocation, isDark && styles.equipmentLocationDark]}>
                      {item.location}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.equipmentDetails}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, isDark && styles.detailLabelDark]}>Condition:</Text>
                  <View
                    style={[
                      styles.conditionBadge,
                      { backgroundColor: getConditionColor(item.condition) + '20' },
                    ]}
                  >
                    <Text style={[styles.conditionText, { color: getConditionColor(item.condition) }]}>
                      {item.condition.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, isDark && styles.detailLabelDark]}>Value:</Text>
                  <Text style={[styles.detailValue, isDark && styles.detailValueDark]}>
                    ${item.currentValue.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Calendar size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    Next Maintenance: {item.nextMaintenance}
                  </Text>
                </View>
                {item.warrantyExpiry && (
                  <View style={styles.detailRow}>
                    <CheckCircle size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                      Warranty: {item.warrantyExpiry}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Add Equipment Button */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.addButton, isDark && styles.addButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>Add Equipment</Text>
          </PushableButton>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  containerDark: {
    backgroundColor: '#111827',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    paddingTop: 10,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  titleDark: {
    color: '#f9fafb',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  subtitleDark: {
    color: '#9ca3af',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statCardDark: {
    backgroundColor: '#1f2937',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statValueDark: {
    color: '#f9fafb',
  },
  statLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  statLabelDark: {
    color: '#9ca3af',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  sectionTitleDark: {
    color: '#f9fafb',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  filterChipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#0ea5e9',
  },
  filterChipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  filterChipTextDark: {
    color: '#d1d5db',
  },
  filterChipTextSelected: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
  equipmentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  equipmentCardDark: {
    backgroundColor: '#1f2937',
  },
  equipmentHeader: {
    marginBottom: 12,
  },
  equipmentTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  equipmentName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  equipmentNameDark: {
    color: '#f9fafb',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  equipmentBrand: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  equipmentBrandDark: {
    color: '#9ca3af',
  },
  equipmentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  equipmentCategory: {
    fontSize: 12,
    color: '#6b7280',
  },
  equipmentCategoryDark: {
    color: '#9ca3af',
  },
  metaIcon: {
    marginLeft: 8,
  },
  equipmentLocation: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  equipmentLocationDark: {
    color: '#0ea5e9',
  },
  equipmentDetails: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  detailLabelDark: {
    color: '#9ca3af',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  detailValueDark: {
    color: '#f9fafb',
  },
  detailText: {
    fontSize: 12,
    color: '#6b7280',
  },
  detailTextDark: {
    color: '#9ca3af',
  },
  conditionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  conditionText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#0ea5e9',
  },
  addButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  addButtonTextDark: {
    color: '#0ea5e9',
  },
});

