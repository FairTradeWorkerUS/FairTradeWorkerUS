// Compliance Tracker Screen - Mobile
// Track licenses, insurance, permits, and certifications

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, CheckCircle, XCircle, Clock, AlertCircle, FileText, Calendar, Download, Plus } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface ComplianceItem {
  id: string;
  name: string;
  type: 'license' | 'insurance' | 'permit' | 'certification' | 'safety';
  status: 'compliant' | 'expiring' | 'expired' | 'missing';
  expiryDate: string;
  renewalDate: string;
  issuer: string;
  documentNumber: string;
  notes: string;
  daysUntilExpiry: number;
}

export default function ComplianceTrackerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const items: ComplianceItem[] = [
    {
      id: '1',
      name: 'General Contractor License',
      type: 'license',
      status: 'compliant',
      expiryDate: '2026-12-31',
      renewalDate: '2026-11-01',
      issuer: 'Texas State Licensing Board',
      documentNumber: 'GC-2024-12345',
      notes: 'Active and in good standing',
      daysUntilExpiry: 712,
    },
    {
      id: '2',
      name: 'General Liability Insurance',
      type: 'insurance',
      status: 'expiring',
      expiryDate: '2025-03-15',
      renewalDate: '2025-02-15',
      issuer: 'State Farm Insurance',
      documentNumber: 'POL-2024-789',
      notes: 'Renewal due in 2 months',
      daysUntilExpiry: 54,
    },
    {
      id: '3',
      name: 'OSHA 30-Hour Certification',
      type: 'certification',
      status: 'expired',
      expiryDate: '2024-12-31',
      renewalDate: '2025-01-15',
      issuer: 'OSHA',
      documentNumber: 'OSH-2021-456',
      notes: 'Expired. Renewal required immediately.',
      daysUntilExpiry: -18,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return '#10b981';
      case 'expiring': return '#f59e0b';
      case 'expired': return '#ef4444';
      case 'missing': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'license': return FileText;
      case 'insurance': return Shield;
      case 'permit': return FileText;
      case 'certification': return CheckCircle;
      case 'safety': return AlertCircle;
      default: return FileText;
    }
  };

  const filteredItems = items.filter(item => {
    if (filterType !== 'all' && item.type !== filterType) return false;
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    return true;
  });

  const expiringSoon = items.filter(item => item.daysUntilExpiry > 0 && item.daysUntilExpiry <= 60).length;
  const expired = items.filter(item => item.status === 'expired').length;

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Shield size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Compliance Tracker</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Track licenses, insurance, and certifications
            </Text>
          </View>
        </View>

        {/* Alerts */}
        {(expired > 0 || expiringSoon > 0) && (
          <View style={styles.section}>
            {expired > 0 && (
              <View style={[styles.alertCard, { backgroundColor: '#ef444420' }]}>
                <XCircle size={24} color="#ef4444" />
                <View style={styles.alertContent}>
                  <Text style={[styles.alertTitle, { color: '#ef4444' }]}>
                    {expired} Expired Item{expired > 1 ? 's' : ''}
                  </Text>
                  <Text style={[styles.alertText, { color: '#ef4444' }]}>
                    Renewal required immediately
                  </Text>
                </View>
              </View>
            )}
            {expiringSoon > 0 && (
              <View style={[styles.alertCard, { backgroundColor: '#f59e0b20' }]}>
                <Clock size={24} color="#f59e0b" />
                <View style={styles.alertContent}>
                  <Text style={[styles.alertTitle, { color: '#f59e0b' }]}>
                    {expiringSoon} Expiring Soon
                  </Text>
                  <Text style={[styles.alertText, { color: '#f59e0b' }]}>
                    Renewal due within 60 days
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Filters */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['All', 'License', 'Insurance', 'Permit', 'Certification', 'Safety'].map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setFilterType(type === 'All' ? 'all' : type.toLowerCase())}
                style={[
                  styles.filterChip,
                  filterType === (type === 'All' ? 'all' : type.toLowerCase()) && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterType === (type === 'All' ? 'all' : type.toLowerCase()) && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Items List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredItems.length} Items
          </Text>
          {filteredItems.map((item) => {
            const Icon = getTypeIcon(item.type);
            return (
              <View key={item.id} style={[styles.itemCard, isDark && styles.itemCardDark]}>
                <View style={styles.itemHeader}>
                  <View style={[styles.iconContainer, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Icon size={24} color={getStatusColor(item.status)} />
                  </View>
                  <View style={styles.itemInfo}>
                    <View style={styles.itemTitleRow}>
                      <Text style={[styles.itemName, isDark && styles.itemNameDark]}>
                        {item.name}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(item.status) + '20' },
                        ]}
                      >
                        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                          {item.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.itemType, isDark && styles.itemTypeDark]}>
                      {item.type.toUpperCase()}
                    </Text>
                    <Text style={[styles.itemNumber, isDark && styles.itemNumberDark]}>
                      {item.documentNumber}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemDetails}>
                  <View style={styles.detailRow}>
                    <Calendar size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.detailLabel, isDark && styles.detailLabelDark]}>Expires:</Text>
                    <Text style={[styles.detailValue, isDark && styles.detailValueDark]}>
                      {item.expiryDate}
                    </Text>
                    {item.daysUntilExpiry > 0 && item.daysUntilExpiry <= 60 && (
                      <Text style={[styles.daysRemaining, { color: '#f59e0b' }]}>
                        ({item.daysUntilExpiry} days)
                      </Text>
                    )}
                    {item.daysUntilExpiry < 0 && (
                      <Text style={[styles.daysRemaining, { color: '#ef4444' }]}>
                        (Expired {Math.abs(item.daysUntilExpiry)} days ago)
                      </Text>
                    )}
                  </View>
                  <View style={styles.detailRow}>
                    <FileText size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.detailLabel, isDark && styles.detailLabelDark]}>Issuer:</Text>
                    <Text style={[styles.detailValue, isDark && styles.detailValueDark]}>
                      {item.issuer}
                    </Text>
                  </View>
                  {item.notes && (
                    <Text style={[styles.itemNotes, isDark && styles.itemNotesDark]}>
                      {item.notes}
                    </Text>
                  )}
                </View>

                <View style={styles.itemActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Download size={16} color="#0ea5e9" />
                    <Text style={styles.actionText}>Download</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Calendar size={16} color="#0ea5e9" />
                    <Text style={styles.actionText}>Renew</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {/* Add Item */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.addButton, isDark && styles.addButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>
              Add Compliance Item
            </Text>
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
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 12,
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
  itemCard: {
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
  itemCardDark: {
    backgroundColor: '#1f2937',
  },
  itemHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  itemNameDark: {
    color: '#f9fafb',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  itemType: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    marginBottom: 4,
  },
  itemTypeDark: {
    color: '#9ca3af',
  },
  itemNumber: {
    fontSize: 12,
    color: '#6b7280',
  },
  itemNumberDark: {
    color: '#9ca3af',
  },
  itemDetails: {
    gap: 8,
    marginBottom: 12,
    paddingLeft: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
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
    fontSize: 12,
    color: '#111827',
    fontWeight: '500',
  },
  detailValueDark: {
    color: '#f9fafb',
  },
  daysRemaining: {
    fontSize: 12,
    fontWeight: '600',
  },
  itemNotes: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
  itemNotesDark: {
    color: '#9ca3af',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#eff6ff',
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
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

