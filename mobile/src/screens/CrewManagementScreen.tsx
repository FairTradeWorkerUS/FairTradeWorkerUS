// Crew Management Screen - Mobile
// Manage crew members, tasks, and work analysis

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, UserPlus, CheckCircle, Clock, DollarSign, MapPin, FileText, Camera, TrendingUp, ListChecks } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface CrewMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  hourlyRate: number;
  hoursWorked: number;
  status: 'active' | 'completed' | 'pending';
  assignedTasks: string[];
  completedTasks: string[];
}

export default function CrewManagementScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'crew' | 'analysis' | 'tasks'>('crew');

  const crewMembers: CrewMember[] = [
    {
      id: '1',
      name: 'John Martinez',
      role: 'Lead Carpenter',
      specialty: 'Framing',
      hourlyRate: 45,
      hoursWorked: 32,
      status: 'active',
      assignedTasks: ['Frame walls', 'Install windows', 'Roof framing'],
      completedTasks: ['Frame walls', 'Install windows'],
    },
    {
      id: '2',
      name: 'Mike Chen',
      role: 'Electrician',
      specialty: 'Residential',
      hourlyRate: 55,
      hoursWorked: 24,
      status: 'active',
      assignedTasks: ['Wire outlets', 'Install panel', 'Test circuits'],
      completedTasks: ['Wire outlets'],
    },
    {
      id: '3',
      name: 'Sarah Johnson',
      role: 'Plumber',
      specialty: 'Residential',
      hourlyRate: 50,
      hoursWorked: 18,
      status: 'active',
      assignedTasks: ['Install fixtures', 'Connect water lines'],
      completedTasks: ['Install fixtures'],
    },
  ];

  const totalBudget = 50000;
  const spent = crewMembers.reduce((sum, member) => sum + (member.hoursWorked * member.hourlyRate), 0);
  const remaining = totalBudget - spent;
  const completionPercentage = (spent / totalBudget) * 100;
  const totalHours = crewMembers.reduce((sum, member) => sum + member.hoursWorked, 0);
  const totalTasks = crewMembers.reduce((sum, member) => sum + member.assignedTasks.length, 0);
  const completedTasks = crewMembers.reduce((sum, member) => sum + member.completedTasks.length, 0);

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Users size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Crew Management</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Manage your team and track progress
            </Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab('crew')}
            style={[
              styles.tab,
              activeTab === 'crew' && styles.tabActive,
              isDark && styles.tabDark,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'crew' && styles.tabTextActive,
                isDark && styles.tabTextDark,
              ]}
            >
              Crew
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('analysis')}
            style={[
              styles.tab,
              activeTab === 'analysis' && styles.tabActive,
              isDark && styles.tabDark,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'analysis' && styles.tabTextActive,
                isDark && styles.tabTextDark,
              ]}
            >
              Analysis
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('tasks')}
            style={[
              styles.tab,
              activeTab === 'tasks' && styles.tabActive,
              isDark && styles.tabDark,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'tasks' && styles.tabTextActive,
                isDark && styles.tabTextDark,
              ]}
            >
              Tasks
            </Text>
          </TouchableOpacity>
        </View>

        {/* Crew Tab */}
        {activeTab === 'crew' && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
                Crew Members ({crewMembers.length})
              </Text>
              <PushableButton
                onPress={() => {}}
                style={[styles.addButton, isDark && styles.addButtonDark]}
              >
                <UserPlus size={18} color="#0ea5e9" />
                <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>Add</Text>
              </PushableButton>
            </View>
            {crewMembers.map((member) => (
              <View key={member.id} style={[styles.memberCard, isDark && styles.memberCardDark]}>
                <View style={styles.memberHeader}>
                  <View style={styles.memberInfo}>
                    <Text style={[styles.memberName, isDark && styles.memberNameDark]}>
                      {member.name}
                    </Text>
                    <Text style={[styles.memberRole, isDark && styles.memberRoleDark]}>
                      {member.role} • {member.specialty}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: member.status === 'active' ? '#10b98120' : '#6b728020' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: member.status === 'active' ? '#10b981' : '#6b7280' },
                      ]}
                    >
                      {member.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.memberStats}>
                  <View style={styles.statItem}>
                    <Clock size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.statValue, isDark && styles.statValueDark]}>
                      {member.hoursWorked}h
                    </Text>
                    <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Hours</Text>
                  </View>
                  <View style={styles.statItem}>
                    <DollarSign size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.statValue, isDark && styles.statValueDark]}>
                      ${(member.hoursWorked * member.hourlyRate).toLocaleString()}
                    </Text>
                    <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Earned</Text>
                  </View>
                  <View style={styles.statItem}>
                    <ListChecks size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.statValue, isDark && styles.statValueDark]}>
                      {member.completedTasks.length}/{member.assignedTasks.length}
                    </Text>
                    <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Tasks</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Work Analysis</Text>
            <View style={[styles.analysisCard, isDark && styles.analysisCardDark]}>
              <View style={styles.analysisRow}>
                <Text style={[styles.analysisLabel, isDark && styles.analysisLabelDark]}>Total Budget</Text>
                <Text style={[styles.analysisValue, isDark && styles.analysisValueDark]}>
                  ${totalBudget.toLocaleString()}
                </Text>
              </View>
              <View style={styles.analysisRow}>
                <Text style={[styles.analysisLabel, isDark && styles.analysisLabelDark]}>Spent</Text>
                <Text style={[styles.analysisValue, isDark && styles.analysisValueDark]}>
                  ${spent.toLocaleString()}
                </Text>
              </View>
              <View style={styles.analysisRow}>
                <Text style={[styles.analysisLabel, isDark && styles.analysisLabelDark]}>Remaining</Text>
                <Text style={[styles.analysisValue, isDark && styles.analysisValueDark]}>
                  ${remaining.toLocaleString()}
                </Text>
              </View>
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${completionPercentage}%`, backgroundColor: '#0ea5e9' },
                    ]}
                  />
                </View>
                <Text style={[styles.progressText, isDark && styles.progressTextDark]}>
                  {completionPercentage.toFixed(1)}% Complete
                </Text>
              </View>
            </View>
            <View style={[styles.statsGrid, isDark && styles.statsGridDark]}>
              <View style={[styles.statCard, isDark && styles.statCardDark]}>
                <Clock size={24} color="#0ea5e9" />
                <Text style={[styles.statCardValue, isDark && styles.statCardValueDark]}>
                  {totalHours}h
                </Text>
                <Text style={[styles.statCardLabel, isDark && styles.statCardLabelDark]}>Total Hours</Text>
              </View>
              <View style={[styles.statCard, isDark && styles.statCardDark]}>
                <ListChecks size={24} color="#10b981" />
                <Text style={[styles.statCardValue, isDark && styles.statCardValueDark]}>
                  {completedTasks}/{totalTasks}
                </Text>
                <Text style={[styles.statCardLabel, isDark && styles.statCardLabelDark]}>Tasks Done</Text>
              </View>
            </View>
          </View>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>All Tasks</Text>
            {crewMembers.map((member) => (
              <View key={member.id} style={[styles.taskCard, isDark && styles.taskCardDark]}>
                <Text style={[styles.taskMemberName, isDark && styles.taskMemberNameDark]}>
                  {member.name}
                </Text>
                {member.assignedTasks.map((task, index) => {
                  const isCompleted = member.completedTasks.includes(task);
                  return (
                    <View key={index} style={styles.taskItem}>
                      <CheckCircle
                        size={20}
                        color={isCompleted ? '#10b981' : isDark ? '#6b7280' : '#9ca3af'}
                        fill={isCompleted ? '#10b981' : 'none'}
                      />
                      <Text
                        style={[
                          styles.taskText,
                          isCompleted && styles.taskTextCompleted,
                          isDark && styles.taskTextDark,
                        ]}
                      >
                        {task}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        )}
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
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  addButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  addButtonTextDark: {
    color: '#0ea5e9',
  },
  memberCard: {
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
  memberCardDark: {
    backgroundColor: '#1f2937',
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  memberNameDark: {
    color: '#f9fafb',
  },
  memberRole: {
    fontSize: 14,
    color: '#6b7280',
  },
  memberRoleDark: {
    color: '#9ca3af',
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
  memberStats: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  statValueDark: {
    color: '#f9fafb',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  statLabelDark: {
    color: '#9ca3af',
  },
  analysisCard: {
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
  analysisCardDark: {
    backgroundColor: '#1f2937',
  },
  analysisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  analysisLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  analysisLabelDark: {
    color: '#9ca3af',
  },
  analysisValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  analysisValueDark: {
    color: '#f9fafb',
  },
  progressContainer: {
    marginTop: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  progressTextDark: {
    color: '#9ca3af',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statsGridDark: {
    backgroundColor: 'transparent',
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
  statCardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statCardValueDark: {
    color: '#f9fafb',
  },
  statCardLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  statCardLabelDark: {
    color: '#9ca3af',
  },
  taskCard: {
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
  taskCardDark: {
    backgroundColor: '#1f2937',
  },
  taskMemberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  taskMemberNameDark: {
    color: '#f9fafb',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  taskText: {
    fontSize: 14,
    color: '#111827',
    flex: 1,
  },
  taskTextDark: {
    color: '#f9fafb',
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#6b7280',
  },
});

