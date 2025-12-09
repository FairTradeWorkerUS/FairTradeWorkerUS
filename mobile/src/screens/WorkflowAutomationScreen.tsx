// Workflow Automation Screen - Mobile
// Create and manage automated workflows

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Zap, Plus, Play, Pause, Trash, Pencil, CheckCircle, Clock, ArrowRight, Gear, Bell, Mail, Calendar, DollarSign, Star, Shield, FileText, Users, TrendingUp, Sparkle, Timer, Warning } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  actions: string[];
  status: 'active' | 'inactive' | 'error';
  executions: number;
  lastRun: string;
  nextRun: string;
}

export default function WorkflowAutomationScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'error'>('all');

  const workflows: Workflow[] = [
    {
      id: '1',
      name: 'Auto-Send Welcome Email',
      description: 'Automatically send welcome email to new customers',
      trigger: 'New customer registered',
      actions: ['Send welcome email', 'Add to mailing list', 'Create follow-up task'],
      status: 'active',
      executions: 234,
      lastRun: '2025-01-19T10:30:00',
      nextRun: 'On trigger',
    },
    {
      id: '2',
      name: 'Job Completion Follow-Up',
      description: 'Send follow-up email and request review after job completion',
      trigger: 'Job status changed to completed',
      actions: ['Send thank you email', 'Request review', 'Schedule follow-up call'],
      status: 'active',
      executions: 156,
      lastRun: '2025-01-18T15:45:00',
      nextRun: 'On trigger',
    },
    {
      id: '3',
      name: 'Auto-Invoice Generation',
      description: 'Automatically generate and send invoice when job is marked complete',
      trigger: 'Job marked as completed',
      actions: ['Generate PDF invoice', 'Send to customer', 'Create payment reminder task'],
      status: 'active',
      executions: 89,
      lastRun: '2025-01-19T08:15:00',
      nextRun: 'On trigger',
    },
    {
      id: '4',
      name: 'Compliance Expiration Warning',
      description: 'Alert contractors when licenses or insurance are expiring soon',
      trigger: 'License/insurance expiring in 30 days',
      actions: ['Send expiration warning', 'Create renewal task', 'Notify admin if critical'],
      status: 'active',
      executions: 8,
      lastRun: '2025-01-19T06:00:00',
      nextRun: 'On trigger',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'inactive': return '#6b7280';
      case 'error': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const filteredWorkflows = workflows.filter(w => {
    if (filterStatus !== 'all' && w.status !== filterStatus) return false;
    return true;
  });

  const totalExecutions = workflows.reduce((sum, w) => sum + w.executions, 0);
  const activeWorkflows = workflows.filter(w => w.status === 'active').length;

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Zap size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Workflow Automation</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Automate your business processes
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Zap size={24} color="#f59e0b" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {activeWorkflows}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Active</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Play size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {totalExecutions}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Executions</Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['All', 'Active', 'Inactive', 'Error'].map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status === 'All' ? 'all' : status.toLowerCase() as 'active' | 'inactive' | 'error')}
                style={[
                  styles.filterChip,
                  filterStatus === (status === 'All' ? 'all' : status.toLowerCase()) && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterStatus === (status === 'All' ? 'all' : status.toLowerCase()) && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Workflows */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredWorkflows.length} Workflows
          </Text>
          {filteredWorkflows.map((workflow) => (
            <View key={workflow.id} style={[styles.workflowCard, isDark && styles.workflowCardDark]}>
              <View style={styles.workflowHeader}>
                <View style={[styles.iconContainer, { backgroundColor: getStatusColor(workflow.status) + '20' }]}>
                  <Zap size={24} color={getStatusColor(workflow.status)} />
                </View>
                <View style={styles.workflowInfo}>
                  <View style={styles.workflowTitleRow}>
                    <Text style={[styles.workflowName, isDark && styles.workflowNameDark]}>
                      {workflow.name}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(workflow.status) + '20' },
                      ]}
                    >
                      <Text style={[styles.statusText, { color: getStatusColor(workflow.status) }]}>
                        {workflow.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.workflowDescription, isDark && styles.workflowDescriptionDark]}>
                    {workflow.description}
                  </Text>
                </View>
              </View>

              <View style={styles.workflowDetails}>
                <View style={styles.detailRow}>
                  <Sparkle size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailLabel, isDark && styles.detailLabelDark]}>Trigger:</Text>
                  <Text style={[styles.detailValue, isDark && styles.detailValueDark]}>
                    {workflow.trigger}
                  </Text>
                </View>
                <View style={styles.workflowActionsList}>
                  <Text style={[styles.actionsLabel, isDark && styles.actionsLabelDark]}>Actions:</Text>
                  {workflow.actions.map((action, index) => (
                    <View key={index} style={styles.actionItem}>
                      <ArrowRight size={12} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text style={[styles.actionText, isDark && styles.actionTextDark]}>
                        {action}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.workflowStats}>
                <View style={styles.statItem}>
                  <Play size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.statText, isDark && styles.statTextDark]}>
                    {workflow.executions} runs
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Clock size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.statText, isDark && styles.statTextDark]}>
                    Last: {new Date(workflow.lastRun).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <View style={styles.workflowActions}>
                <TouchableOpacity
                  style={[
                    styles.toggleButton,
                    workflow.status === 'active' && styles.toggleButtonActive,
                    isDark && styles.toggleButtonDark,
                  ]}
                >
                  {workflow.status === 'active' ? (
                    <Pause size={16} color={workflow.status === 'active' ? '#ffffff' : '#0ea5e9'} />
                  ) : (
                    <Play size={16} color={workflow.status === 'active' ? '#ffffff' : '#0ea5e9'} />
                  )}
                  <Text
                    style={[
                      styles.toggleText,
                      workflow.status === 'active' && styles.toggleTextActive,
                      isDark && styles.toggleTextDark,
                    ]}
                  >
                    {workflow.status === 'active' ? 'Pause' : 'Activate'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.editButton}>
                  <Pencil size={16} color="#0ea5e9" />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Create Workflow */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.createButton, isDark && styles.createButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.createButtonText, isDark && styles.createButtonTextDark]}>
              Create Workflow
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statValueDark: {
    color: '#f9fafb',
  },
  statLabel: {
    fontSize: 12,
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
  workflowCard: {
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
  workflowCardDark: {
    backgroundColor: '#1f2937',
  },
  workflowHeader: {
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
  workflowInfo: {
    flex: 1,
  },
  workflowTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  workflowName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  workflowNameDark: {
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
  workflowDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  workflowDescriptionDark: {
    color: '#9ca3af',
  },
  workflowDetails: {
    gap: 12,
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
  workflowActionsList: {
    gap: 6,
    marginTop: 8,
  },
  actionsLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    marginBottom: 4,
  },
  actionsLabelDark: {
    color: '#9ca3af',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#6b7280',
  },
  actionTextDark: {
    color: '#9ca3af',
  },
  workflowStats: {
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
  statText: {
    fontSize: 12,
    color: '#6b7280',
  },
  statTextDark: {
    color: '#9ca3af',
  },
  workflowActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  toggleButtonActive: {
    backgroundColor: '#0ea5e9',
    borderColor: '#0ea5e9',
  },
  toggleButtonDark: {
    backgroundColor: '#111827',
    borderColor: '#0ea5e9',
  },
  toggleText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  toggleTextActive: {
    color: '#ffffff',
  },
  toggleTextDark: {
    color: '#0ea5e9',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#eff6ff',
  },
  editText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  createButton: {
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
  createButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  createButtonTextDark: {
    color: '#0ea5e9',
  },
});

