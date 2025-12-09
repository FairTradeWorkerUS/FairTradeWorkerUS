// Customer Relationship Manager Screen - Mobile
// Enterprise-grade CRM for managing customers and deals

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, Plus, Calendar, MessageCircle, FileText, DollarSign, TrendingUp, Star, Clock, CheckCircle, WarningCircle, Phone, Video, Mail, MapPin, Briefcase, Funnel, Target, Bell, Tag, Search, Filter, ArrowRight, Download, Share, Building, Globe, CreditCard, Receipt, Note, Camera, PaperPlane, Timer, Zap, Brain, Gear, Play, Pause, Stop, Archive, Trash, Eye, EyeSlash, Lock, LockOpen, UserPlus, UserMinus, Handshake, Trophy, TrendingDown } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  status: 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost' | 'vip' | 'at-risk';
  totalSpent: number;
  jobsCompleted: number;
  averageRating: number;
  lastContact: string;
  nextFollowUp: string;
  lifetimeValue: number;
  tags: string[];
  notes: string;
  company?: string;
  probability: number;
  estimatedValue: number;
  stage: string;
}

export default function CustomerRelationshipManagerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost' | 'vip' | 'at-risk'>('all');
  const [activeTab, setActiveTab] = useState<'customers' | 'deals' | 'pipeline'>('customers');

  const customers: Customer[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah@email.com',
      phone: '(555) 123-4567',
      location: 'Austin, TX',
      status: 'vip',
      totalSpent: 125000,
      jobsCompleted: 3,
      averageRating: 5.0,
      lastContact: '2025-01-18',
      nextFollowUp: '2025-01-25',
      lifetimeValue: 125000,
      tags: ['VIP', 'Repeat Customer', 'High Value'],
      notes: 'Excellent customer, always pays on time',
      probability: 95,
      estimatedValue: 50000,
      stage: 'negotiation',
    },
    {
      id: '2',
      name: 'David Wilson',
      email: 'david@email.com',
      phone: '(555) 234-5678',
      location: 'Dallas, TX',
      status: 'qualified',
      totalSpent: 0,
      jobsCompleted: 0,
      averageRating: 0,
      lastContact: '2025-01-19',
      nextFollowUp: '2025-01-22',
      lifetimeValue: 0,
      tags: ['New Lead', 'High Potential'],
      notes: 'Interested in roof replacement, insurance claim approved',
      probability: 75,
      estimatedValue: 12000,
      stage: 'proposal',
    },
    {
      id: '3',
      name: 'Michael Chen',
      email: 'michael@email.com',
      phone: '(555) 345-6789',
      location: 'Houston, TX',
      status: 'at-risk',
      totalSpent: 45000,
      jobsCompleted: 1,
      averageRating: 3.5,
      lastContact: '2025-01-10',
      nextFollowUp: '2025-01-20',
      lifetimeValue: 45000,
      tags: ['At Risk', 'Needs Follow-up'],
      notes: 'Payment delayed, needs attention',
      probability: 40,
      estimatedValue: 0,
      stage: 'negotiation',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vip': return '#f59e0b';
      case 'won': return '#10b981';
      case 'qualified': return '#3b82f6';
      case 'proposal': return '#6366f1';
      case 'negotiation': return '#a855f7';
      case 'at-risk': return '#ef4444';
      case 'lead': return '#6b7280';
      case 'lost': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const filteredCustomers = customers.filter(customer => {
    if (filterStatus !== 'all' && customer.status !== filterStatus) return false;
    if (searchQuery && !customer.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !customer.email.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !customer.location.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const totalDeals = customers.filter(c => c.status === 'proposal' || c.status === 'negotiation').length;
  const avgLifetimeValue = customers.length > 0
    ? customers.reduce((sum, c) => sum + c.lifetimeValue, 0) / customers.length
    : 0;

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Users size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>CRM</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Customer Relationship Manager
            </Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab('customers')}
            style={[
              styles.tab,
              activeTab === 'customers' && styles.tabActive,
              isDark && styles.tabDark,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'customers' && styles.tabTextActive,
                isDark && styles.tabTextDark,
              ]}
            >
              Customers
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('deals')}
            style={[
              styles.tab,
              activeTab === 'deals' && styles.tabActive,
              isDark && styles.tabDark,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'deals' && styles.tabTextActive,
                isDark && styles.tabTextDark,
              ]}
            >
              Deals
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('pipeline')}
            style={[
              styles.tab,
              activeTab === 'pipeline' && styles.tabActive,
              isDark && styles.tabDark,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'pipeline' && styles.tabTextActive,
                isDark && styles.tabTextDark,
              ]}
            >
              Pipeline
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <DollarSign size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${(totalRevenue / 1000).toFixed(0)}K
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Revenue</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Target size={24} color="#3b82f6" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>{totalDeals}</Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Active Deals</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <TrendingUp size={24} color="#f59e0b" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${(avgLifetimeValue / 1000).toFixed(0)}K
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Avg LTV</Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.section}>
          <View style={[styles.searchContainer, isDark && styles.searchContainerDark]}>
            <Search size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
            <TextInput
              style={[styles.searchInput, isDark && styles.searchInputDark]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search customers..."
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

        {/* Status Filter */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['All', 'Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'VIP', 'At Risk'].map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status === 'All' ? 'all' : status.toLowerCase().replace(' ', '-') as any)}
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

        {/* Customers List */}
        {activeTab === 'customers' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
              {filteredCustomers.length} Customers
            </Text>
            {filteredCustomers.map((customer) => (
              <TouchableOpacity
                key={customer.id}
                style={[styles.customerCard, isDark && styles.customerCardDark]}
              >
                <View style={styles.customerHeader}>
                  <View style={[styles.avatar, { backgroundColor: getStatusColor(customer.status) }]}>
                    <Text style={styles.avatarText}>
                      {customer.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.customerInfo}>
                    <View style={styles.customerTitleRow}>
                      <Text style={[styles.customerName, isDark && styles.customerNameDark]}>
                        {customer.name}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(customer.status) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: getStatusColor(customer.status) },
                          ]}
                        >
                          {customer.status.toUpperCase().replace('-', ' ')}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.customerMeta}>
                      <MapPin size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                        {customer.location}
                      </Text>
                      {customer.company && (
                        <>
                          <Text style={[styles.metaSeparator, isDark && styles.metaSeparatorDark]}>•</Text>
                          <Building size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                          <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                            {customer.company}
                          </Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>

                <View style={styles.customerStats}>
                  <View style={styles.statItem}>
                    <DollarSign size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Spent:</Text>
                    <Text style={[styles.statValue, isDark && styles.statValueDark]}>
                      ${customer.totalSpent.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Briefcase size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Jobs:</Text>
                    <Text style={[styles.statValue, isDark && styles.statValueDark]}>
                      {customer.jobsCompleted}
                    </Text>
                  </View>
                  {customer.averageRating > 0 && (
                    <View style={styles.statItem}>
                      <Star size={16} color="#f59e0b" fill="#f59e0b" />
                      <Text style={[styles.statValue, isDark && styles.statValueDark]}>
                        {customer.averageRating.toFixed(1)}
                      </Text>
                    </View>
                  )}
                </View>

                {customer.tags.length > 0 && (
                  <View style={styles.tagsContainer}>
                    {customer.tags.map((tag, index) => (
                      <View key={index} style={[styles.tag, isDark && styles.tagDark]}>
                        <Text style={[styles.tagText, isDark && styles.tagTextDark]}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.customerActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Phone size={16} color="#0ea5e9" />
                    <Text style={styles.actionText}>Call</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Mail size={16} color="#0ea5e9" />
                    <Text style={styles.actionText}>Email</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <MessageCircle size={16} color="#0ea5e9" />
                    <Text style={styles.actionText}>Message</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Pipeline View */}
        {activeTab === 'pipeline' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Sales Pipeline</Text>
            {['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won'].map((stage) => {
              const stageCustomers = customers.filter(c => c.stage === stage.toLowerCase());
              return (
                <View key={stage} style={[styles.pipelineStage, isDark && styles.pipelineStageDark]}>
                  <View style={styles.stageHeader}>
                    <Text style={[styles.stageTitle, isDark && styles.stageTitleDark]}>
                      {stage}
                    </Text>
                    <View style={[styles.stageCount, isDark && styles.stageCountDark]}>
                      <Text style={[styles.stageCountText, isDark && styles.stageCountTextDark]}>
                        {stageCustomers.length}
                      </Text>
                    </View>
                  </View>
                  {stageCustomers.map((customer) => (
                    <View key={customer.id} style={[styles.pipelineCard, isDark && styles.pipelineCardDark]}>
                      <Text style={[styles.pipelineName, isDark && styles.pipelineNameDark]}>
                        {customer.name}
                      </Text>
                      <Text style={[styles.pipelineValue, isDark && styles.pipelineValueDark]}>
                        ${customer.estimatedValue.toLocaleString()}
                      </Text>
                      <View style={styles.probabilityBar}>
                        <View
                          style={[
                            styles.probabilityFill,
                            { width: `${customer.probability}%`, backgroundColor: getStatusColor(customer.status) },
                          ]}
                        />
                      </View>
                      <Text style={[styles.probabilityText, isDark && styles.probabilityTextDark]}>
                        {customer.probability}% probability
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
        )}

        {/* Add Customer */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.addButton, isDark && styles.addButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>
              Add Customer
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
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  tabDark: {
    backgroundColor: '#1f2937',
  },
  tabActive: {
    backgroundColor: '#eff6ff',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabTextDark: {
    color: '#9ca3af',
  },
  tabTextActive: {
    color: '#0ea5e9',
    fontWeight: '600',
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
    fontSize: 18,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchContainerDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  searchInputDark: {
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
  customerCard: {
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
  customerCardDark: {
    backgroundColor: '#1f2937',
  },
  customerHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  customerInfo: {
    flex: 1,
  },
  customerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  customerNameDark: {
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
  customerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  metaTextDark: {
    color: '#9ca3af',
  },
  metaSeparator: {
    fontSize: 12,
    color: '#6b7280',
  },
  metaSeparatorDark: {
    color: '#9ca3af',
  },
  customerStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#f3f4f6',
  },
  tagDark: {
    backgroundColor: '#111827',
  },
  tagText: {
    fontSize: 10,
    color: '#6b7280',
    fontWeight: '500',
  },
  tagTextDark: {
    color: '#9ca3af',
  },
  customerActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#eff6ff',
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  pipelineStage: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  pipelineStageDark: {
    backgroundColor: '#1f2937',
  },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  stageTitleDark: {
    color: '#f9fafb',
  },
  stageCount: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageCountDark: {
    backgroundColor: '#111827',
  },
  stageCountText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0ea5e9',
  },
  stageCountTextDark: {
    color: '#0ea5e9',
  },
  pipelineCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  pipelineCardDark: {
    backgroundColor: '#111827',
  },
  pipelineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  pipelineNameDark: {
    color: '#f9fafb',
  },
  pipelineValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0ea5e9',
    marginBottom: 8,
  },
  pipelineValueDark: {
    color: '#0ea5e9',
  },
  probabilityBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  probabilityFill: {
    height: '100%',
    borderRadius: 3,
  },
  probabilityText: {
    fontSize: 12,
    color: '#6b7280',
  },
  probabilityTextDark: {
    color: '#9ca3af',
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

