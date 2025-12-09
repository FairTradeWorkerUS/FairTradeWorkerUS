// Client Portal Screen - Mobile
// Homeowner project tracking and management

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { House, Calendar, FileText, MessageCircle, DollarSign, Image, CheckCircle, Clock, AlertCircle, Download, Share, Camera, Plus, ChevronRight } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Project {
  id: string;
  title: string;
  contractor: string;
  status: 'planning' | 'in-progress' | 'review' | 'completed';
  startDate: string;
  endDate: string;
  budget: number;
  paid: number;
  progress: number;
  photos: string[];
  documents: string[];
  messages: number;
}

interface Update {
  id: string;
  date: string;
  title: string;
  description: string;
  photos?: string[];
  contractor: string;
}

export default function ClientPortalScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);

  const projects: Project[] = [
    {
      id: '1',
      title: 'Kitchen Remodel',
      contractor: 'ABC Construction',
      status: 'in-progress',
      startDate: '2025-01-10',
      endDate: '2025-02-15',
      budget: 45000,
      paid: 28000,
      progress: 62,
      photos: [],
      documents: ['contract.pdf', 'permit.pdf'],
      messages: 12,
    },
    {
      id: '2',
      title: 'Bathroom Renovation',
      contractor: 'Luxury Builders',
      status: 'planning',
      startDate: '2025-02-01',
      endDate: '2025-03-01',
      budget: 28000,
      paid: 5000,
      progress: 18,
      photos: [],
      documents: ['contract.pdf'],
      messages: 3,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'in-progress': return '#3b82f6';
      case 'review': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const totalSpent = projects.reduce((sum, p) => sum + p.paid, 0);
  const activeProjects = projects.filter(p => p.status === 'in-progress').length;

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <House size={32} color="#0ea5e9" />
            <View style={styles.headerText}>
              <Text style={[styles.title, isDark && styles.titleDark]}>Client Portal</Text>
              <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
                Track your projects and communicate with contractors
              </Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Active Projects</Text>
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>{activeProjects}</Text>
            <House size={20} color="#0ea5e9" style={styles.statIcon} />
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Spent</Text>
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${totalSpent.toLocaleString()}
            </Text>
            <DollarSign size={20} color="#10b981" style={styles.statIcon} />
          </View>
        </View>

        {/* Projects List */}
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
                  <Text style={[styles.projectTitle, isDark && styles.projectTitleDark]}>
                    {project.title}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(project.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[styles.statusText, { color: getStatusColor(project.status) }]}
                    >
                      {project.status.replace('-', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.contractorName, isDark && styles.contractorNameDark]}>
                  {project.contractor}
                </Text>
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

              <View style={styles.projectFooter}>
                <View style={styles.projectInfo}>
                  <Calendar size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.projectInfoText, isDark && styles.projectInfoTextDark]}>
                    {project.startDate} - {project.endDate}
                  </Text>
                </View>
                <View style={styles.projectInfo}>
                  <DollarSign size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.projectInfoText, isDark && styles.projectInfoTextDark]}>
                    ${project.paid.toLocaleString()} / ${project.budget.toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.projectActions}>
                <TouchableOpacity style={styles.actionButton}>
                  <MessageCircle size={18} color="#0ea5e9" />
                  <Text style={styles.actionText}>{project.messages} Messages</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <FileText size={18} color="#0ea5e9" />
                  <Text style={styles.actionText}>{project.documents.length} Docs</Text>
                </TouchableOpacity>
              </View>

              <ChevronRight size={20} color={isDark ? '#9ca3af' : '#6b7280'} style={styles.chevron} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <PushableButton
              onPress={() => navigation.navigate('JobPost' as never)}
              style={[styles.actionCard, isDark && styles.actionCardDark]}
            >
              <Plus size={24} color="#0ea5e9" />
              <Text style={[styles.actionCardText, isDark && styles.actionCardTextDark]}>
                New Project
              </Text>
            </PushableButton>
            <PushableButton
              onPress={() => {}}
              style={[styles.actionCard, isDark && styles.actionCardDark]}
            >
              <Camera size={24} color="#0ea5e9" />
              <Text style={[styles.actionCardText, isDark && styles.actionCardTextDark]}>
                Upload Photos
              </Text>
            </PushableButton>
          </View>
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
    padding: 20,
    paddingTop: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  titleDark: {
    color: '#f9fafb',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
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
  statIcon: {
    position: 'absolute',
    top: 16,
    right: 16,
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
  contractorName: {
    fontSize: 14,
    color: '#6b7280',
  },
  contractorNameDark: {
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
  projectFooter: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  projectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  projectInfoText: {
    fontSize: 12,
    color: '#6b7280',
  },
  projectInfoTextDark: {
    color: '#9ca3af',
  },
  projectActions: {
    flexDirection: 'row',
    gap: 12,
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
  chevron: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  actionCardDark: {
    backgroundColor: '#1f2937',
  },
  actionCardText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  actionCardTextDark: {
    color: '#f9fafb',
  },
});

