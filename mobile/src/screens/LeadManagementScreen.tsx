// Lead Management Screen - Mobile
// Manage leads, scoring, and conversion pipeline

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserCircle, Plus, Funnel, CheckCircle, Clock, Star, MapPin, DollarSign, Phone, Mail, Calendar, Target, Medal } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  serviceType: string;
  budget: number;
  timeline: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
  source: string;
  score: number;
  notes: string;
  lastContact: string;
  nextFollowUp: string;
}

export default function LeadManagementScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  const leads: Lead[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah@email.com',
      phone: '(555) 123-4567',
      location: 'Austin, TX',
      serviceType: 'Kitchen Remodel',
      budget: 45000,
      timeline: '2-3 months',
      status: 'qualified',
      source: 'Website',
      score: 85,
      notes: 'Interested in full kitchen renovation. Budget approved.',
      lastContact: '2025-01-18',
      nextFollowUp: '2025-01-22',
    },
    {
      id: '2',
      name: 'Michael Chen',
      email: 'michael@email.com',
      phone: '(555) 234-5678',
      location: 'Dallas, TX',
      serviceType: 'Roof Replacement',
      budget: 12000,
      timeline: '1 month',
      status: 'proposal',
      source: 'Referral',
      score: 92,
      notes: 'Urgent roof replacement needed. Insurance claim approved.',
      lastContact: '2025-01-19',
      nextFollowUp: '2025-01-21',
    },
  ];

  const statuses = ['All', 'New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'won': return '#10b981';
      case 'proposal': return '#3b82f6';
      case 'qualified': return '#f59e0b';
      case 'contacted': return '#6366f1';
      case 'new': return '#6b7280';
      case 'lost': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const filteredLeads = leads.filter(lead => {
    if (filterStatus !== 'all' && lead.status !== filterStatus.toLowerCase()) return false;
    return true;
  });

  const totalValue = filteredLeads.reduce((sum, lead) => sum + lead.budget, 0);
  const avgScore = filteredLeads.length > 0
    ? filteredLeads.reduce((sum, lead) => sum + lead.score, 0) / filteredLeads.length
    : 0;

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <UserCircle size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Lead Management</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Track and convert leads
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Target size={24} color="#0ea5e9" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>{filteredLeads.length}</Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Active Leads</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <DollarSign size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${(totalValue / 1000).toFixed(0)}K
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Value</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Medal size={24} color="#f59e0b" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {avgScore.toFixed(0)}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Avg Score</Text>
          </View>
        </View>

        {/* Status Filter */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusContainer}>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status === 'All' ? 'all' : status.toLowerCase())}
                style={[
                  styles.statusChip,
                  filterStatus === (status === 'All' ? 'all' : status.toLowerCase()) && styles.statusChipSelected,
                  isDark && styles.statusChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    filterStatus === (status === 'All' ? 'all' : status.toLowerCase()) && styles.statusChipTextSelected,
                    isDark && styles.statusChipTextDark,
                  ]}
                >
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Leads List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredLeads.length} Leads
          </Text>
          {filteredLeads.map((lead) => (
            <TouchableOpacity
              key={lead.id}
              style={[styles.leadCard, isDark && styles.leadCardDark]}
            >
              <View style={styles.leadHeader}>
                <View style={styles.leadInfo}>
                  <View style={styles.leadTitleRow}>
                    <Text style={[styles.leadName, isDark && styles.leadNameDark]}>
                      {lead.name}
                    </Text>
                    <View
                      style={[
                        styles.scoreBadge,
                        { backgroundColor: getScoreColor(lead.score) + '20' },
                      ]}
                    >
                      <Text style={[styles.scoreText, { color: getScoreColor(lead.score) }]}>
                        {lead.score}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.leadMeta}>
                    <MapPin size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.leadLocation, isDark && styles.leadLocationDark]}>
                      {lead.location}
                    </Text>
                    <Text style={[styles.leadSeparator, isDark && styles.leadSeparatorDark]}>•</Text>
                    <Text style={[styles.leadService, isDark && styles.leadServiceDark]}>
                      {lead.serviceType}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(lead.status) + '20' },
                  ]}
                >
                  <Text style={[styles.statusText, { color: getStatusColor(lead.status) }]}>
                    {lead.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.leadDetails}>
                <View style={styles.detailRow}>
                  <DollarSign size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    Budget: ${lead.budget.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Clock size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    Timeline: {lead.timeline}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Calendar size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    Follow-up: {lead.nextFollowUp}
                  </Text>
                </View>
              </View>

              <View style={styles.leadActions}>
                <TouchableOpacity style={styles.actionButton}>
                  <Phone size={18} color="#0ea5e9" />
                  <Text style={styles.actionText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Mail size={18} color="#0ea5e9" />
                  <Text style={styles.actionText}>Email</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Calendar size={18} color="#0ea5e9" />
                  <Text style={styles.actionText}>Schedule</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Add Lead Button */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.addButton, isDark && styles.addButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>Add Lead</Text>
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
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statusChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  statusChipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#0ea5e9',
  },
  statusChipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  statusChipTextDark: {
    color: '#d1d5db',
  },
  statusChipTextSelected: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
  leadCard: {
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
  leadCardDark: {
    backgroundColor: '#1f2937',
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leadInfo: {
    flex: 1,
  },
  leadTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  leadName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  leadNameDark: {
    color: '#f9fafb',
  },
  scoreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  scoreText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  leadMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  leadLocation: {
    fontSize: 12,
    color: '#6b7280',
  },
  leadLocationDark: {
    color: '#9ca3af',
  },
  leadSeparator: {
    fontSize: 12,
    color: '#6b7280',
  },
  leadSeparatorDark: {
    color: '#9ca3af',
  },
  leadService: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  leadServiceDark: {
    color: '#0ea5e9',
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
  leadDetails: {
    gap: 8,
    marginBottom: 12,
    paddingLeft: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 12,
    color: '#6b7280',
  },
  detailTextDark: {
    color: '#9ca3af',
  },
  leadActions: {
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

