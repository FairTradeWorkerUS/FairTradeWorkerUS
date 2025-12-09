// Project Manager Screen - Mobile
// Manage projects, tasks, and team collaboration

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Folder, Calendar, Users, CheckCircle, Clock, AlertCircle, Plus, ChevronRight, Target } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Project {
  id: string;
  name: string;
  client: string;
  status: 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  progress: number;
  team: string[];
  taskCount: number;
  completedTasks: number;
}

export default function ProjectManagerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const projects: Project[] = [
    {
      id: '1',
      name: 'Kitchen Remodel - Johnson',
      client: 'Sarah Johnson',
      status: 'in-progress',
      priority: 'high',
      startDate: '2025-01-10',
      endDate: '2025-02-15',
      budget: 45000,
      spent: 28000,
      progress: 62,
      team: ['John Martinez', 'Mike Chen'],
      taskCount: 12,
      completedTasks: 7,
    },
    {
      id: '2',
      name: 'Roof Replacement - Wilson',
      client: 'David Wilson',
      status: 'planning',
      priority: 'medium',
      startDate: '2025-01-25',
      endDate: '2025-01-28',
      budget: 12000,
      spent: 0,
      progress: 15,
      team: ['Sarah Johnson'],
      taskCount: 8,
      completedTasks: 1,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'in-progress': return '#3b82f6';
      case 'planning': return '#f59e0b';
      case 'on-hold': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'medium': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Folder size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Project Manager</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Manage your projects and tasks
            </Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Active Projects</Text>
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {projects.filter(p => p.status === 'in-progress').length}
            </Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Budget</Text>
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${projects.reduce((sum, p) => sum + p.budget, 0).toLocaleString()}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>My Projects</Text>
          {projects.map((project) => (
            <TouchableOpacity
              key={project.id}
              style={[styles.projectCard, isDark && styles.projectCardDark]}
              onPress={() => setSelectedProject(project)}
            >
              <View style={styles.projectHeader}>
                <View style={styles.projectTitleRow}>
                  <Text style={[styles.projectTitle, isDark && styles.projectTitleDark]} numberOfLines={1}>
                    {project.name}
                  </Text>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(project.priority) + '20' }]}>
                    <Text style={[styles.priorityText, { color: getPriorityColor(project.priority) }]}>
                      {project.priority.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.clientName, isDark && styles.clientNameDark]}>{project.client}</Text>
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${project.progress}%`, backgroundColor: getStatusColor(project.status) },
                    ]}
                  />
                </View>
                <Text style={[styles.progressText, isDark && styles.progressTextDark]}>
                  {project.progress}% Complete
                </Text>
              </View>

              <View style={styles.projectInfo}>
                <View style={styles.infoRow}>
                  <Calendar size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                    {project.startDate} - {project.endDate}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Users size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                    {project.team.length} team members
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <CheckCircle size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                    {project.completedTasks}/{project.taskCount} tasks
                  </Text>
                </View>
              </View>

              <View style={styles.projectFooter}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(project.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(project.status) }]}>
                    {project.status.replace('-', ' ').toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.budgetText, isDark && styles.budgetTextDark]}>
                  ${project.spent.toLocaleString()} / ${project.budget.toLocaleString()}
                </Text>
              </View>

              <ChevronRight size={20} color={isDark ? '#9ca3af' : '#6b7280'} style={styles.chevron} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.newProjectButton, isDark && styles.newProjectButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.newProjectText, isDark && styles.newProjectTextDark]}>New Project</Text>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statCardDark: {
    backgroundColor: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  statLabelDark: {
    color: '#9ca3af',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statValueDark: {
    color: '#f9fafb',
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
  projectCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    position: 'relative',
  },
  projectCardDark: {
    backgroundColor: '#1f2937',
  },
  projectHeader: {
    marginBottom: 12,
  },
  projectTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  projectTitleDark: {
    color: '#f9fafb',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  clientName: {
    fontSize: 14,
    color: '#6b7280',
  },
  clientNameDark: {
    color: '#9ca3af',
  },
  progressContainer: {
    marginBottom: 12,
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
  },
  progressTextDark: {
    color: '#9ca3af',
  },
  projectInfo: {
    gap: 8,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
  },
  infoTextDark: {
    color: '#9ca3af',
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  budgetText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  budgetTextDark: {
    color: '#f9fafb',
  },
  chevron: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  newProjectButton: {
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
  newProjectButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  newProjectText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  newProjectTextDark: {
    color: '#0ea5e9',
  },
});

