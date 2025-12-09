// Reporting Suite Screen - Mobile
// Generate and view business reports

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChartBar, FileText, Download, Calendar, TrendingUp, TrendingDown, DollarSign, Users, Briefcase, CheckCircle, Clock, ChartPie, ChartLine } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Report {
  id: string;
  name: string;
  type: 'financial' | 'performance' | 'customer' | 'operational';
  dateRange: string;
  generatedDate: string;
  status: 'ready' | 'generating' | 'error';
  size: string;
}

export default function ReportingSuiteScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState('all');

  const reports: Report[] = [
    {
      id: '1',
      name: 'Monthly Financial Report - January 2025',
      type: 'financial',
      dateRange: '2025-01-01 to 2025-01-31',
      generatedDate: '2025-01-31',
      status: 'ready',
      size: '2.4 MB',
    },
    {
      id: '2',
      name: 'Performance Dashboard - Q4 2024',
      type: 'performance',
      dateRange: '2024-10-01 to 2024-12-31',
      generatedDate: '2025-01-01',
      status: 'ready',
      size: '1.8 MB',
    },
    {
      id: '3',
      name: 'Customer Analysis Report',
      type: 'customer',
      dateRange: '2024-12-01 to 2025-01-31',
      generatedDate: '2025-01-20',
      status: 'ready',
      size: '3.2 MB',
    },
  ];

  const financialMetrics = {
    totalRevenue: 125000,
    totalExpenses: 45000,
    netProfit: 80000,
    growthRate: 15.5,
    averageJobValue: 8500,
  };

  const performanceMetrics = {
    jobsCompleted: 45,
    jobsInProgress: 12,
    averageCompletionTime: '4.2 days',
    customerSatisfaction: 4.8,
    onTimeRate: 94.5,
    repeatCustomerRate: 42,
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'financial': return DollarSign;
      case 'performance': return ChartBar;
      case 'customer': return Users;
      case 'operational': return Briefcase;
      default: return FileText;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'financial': return '#10b981';
      case 'performance': return '#3b82f6';
      case 'customer': return '#0ea5e9';
      case 'operational': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const filteredReports = reports.filter(r => reportType === 'all' || r.type === reportType);

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <ChartBar size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Reporting Suite</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Generate and view business reports
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <DollarSign size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${(financialMetrics.totalRevenue / 1000).toFixed(0)}K
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Revenue</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Briefcase size={24} color="#3b82f6" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {performanceMetrics.jobsCompleted}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Completed</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <TrendingUp size={24} color="#f59e0b" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {financialMetrics.growthRate}%
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Growth</Text>
          </View>
        </View>

        {/* Report Types */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Report Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['All', 'Financial', 'Performance', 'Customer', 'Operational'].map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setReportType(type === 'All' ? 'all' : type.toLowerCase())}
                style={[
                  styles.filterChip,
                  reportType === (type === 'All' ? 'all' : type.toLowerCase()) && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    reportType === (type === 'All' ? 'all' : type.toLowerCase()) && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Reports List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredReports.length} Reports
          </Text>
          {filteredReports.map((report) => {
            const Icon = getTypeIcon(report.type);
            return (
              <View key={report.id} style={[styles.reportCard, isDark && styles.reportCardDark]}>
                <View style={[styles.iconContainer, { backgroundColor: getTypeColor(report.type) + '20' }]}>
                  <Icon size={24} color={getTypeColor(report.type)} />
                </View>
                <View style={styles.reportInfo}>
                  <Text style={[styles.reportName, isDark && styles.reportNameDark]}>
                    {report.name}
                  </Text>
                  <View style={styles.reportMeta}>
                    <Calendar size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                    <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                      {report.dateRange}
                    </Text>
                  </View>
                  <View style={styles.reportFooter}>
                    <Text style={[styles.reportSize, isDark && styles.reportSizeDark]}>
                      {report.size}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: report.status === 'ready' ? '#10b98120' : '#6b728020' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: report.status === 'ready' ? '#10b981' : '#6b7280' },
                        ]}
                      >
                        {report.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity style={styles.downloadButton}>
                  <Download size={20} color="#0ea5e9" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Generate Report */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.generateButton, isDark && styles.generateButtonDark]}
          >
            <ChartBar size={20} color="#0ea5e9" />
            <Text style={[styles.generateButtonText, isDark && styles.generateButtonTextDark]}>
              Generate New Report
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
    fontSize: 20,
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
  reportCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    alignItems: 'center',
  },
  reportCardDark: {
    backgroundColor: '#1f2937',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reportInfo: {
    flex: 1,
  },
  reportName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  reportNameDark: {
    color: '#f9fafb',
  },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  metaTextDark: {
    color: '#9ca3af',
  },
  reportFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reportSize: {
    fontSize: 12,
    color: '#6b7280',
  },
  reportSizeDark: {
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
  downloadButton: {
    padding: 8,
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  generateButton: {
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
  generateButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  generateButtonTextDark: {
    color: '#0ea5e9',
  },
});

