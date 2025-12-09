// Scheduling Calendar Screen - Mobile
// Manage appointments and schedule

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Clock, Plus, CheckCircle, User, MapPin, Phone, Mail, Briefcase, AlertCircle } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Appointment {
  id: string;
  title: string;
  client: string;
  project: string;
  start: Date;
  end: Date;
  type: 'consultation' | 'site-visit' | 'meeting' | 'work' | 'other';
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  location: string;
  notes: string;
}

export default function SchedulingCalendarScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const appointments: Appointment[] = [
    {
      id: '1',
      title: 'Kitchen Remodel Consultation',
      client: 'Sarah Johnson',
      project: 'Kitchen Remodel - Johnson',
      start: new Date(2025, 0, 20, 10, 0),
      end: new Date(2025, 0, 20, 11, 30),
      type: 'consultation',
      status: 'confirmed',
      location: '123 Main St, Austin, TX',
      notes: 'Initial consultation for kitchen remodel project',
    },
    {
      id: '2',
      title: 'Site Visit - Roof Inspection',
      client: 'David Wilson',
      project: 'Roof Replacement - Wilson',
      start: new Date(2025, 0, 22, 14, 0),
      end: new Date(2025, 0, 22, 16, 0),
      type: 'site-visit',
      status: 'scheduled',
      location: '456 Oak Ave, Dallas, TX',
      notes: 'Inspect roof condition and take measurements',
    },
  ];

  const todayAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.start);
    return aptDate.toDateString() === selectedDate.toDateString();
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'consultation': return '#3b82f6';
      case 'site-visit': return '#10b981';
      case 'meeting': return '#a855f7';
      case 'work': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Calendar size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Schedule</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Manage your appointments and calendar
            </Text>
          </View>
        </View>

        {/* Today's Appointments */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            Today's Appointments ({todayAppointments.length})
          </Text>
          {todayAppointments.length === 0 ? (
            <View style={[styles.emptyCard, isDark && styles.emptyCardDark]}>
              <Calendar size={48} color={isDark ? '#6b7280' : '#9ca3af'} />
              <Text style={[styles.emptyText, isDark && styles.emptyTextDark]}>
                No appointments scheduled for today
              </Text>
            </View>
          ) : (
            todayAppointments.map((apt) => (
              <View key={apt.id} style={[styles.appointmentCard, isDark && styles.appointmentCardDark]}>
                <View style={[styles.typeIndicator, { backgroundColor: getTypeColor(apt.type) }]} />
                <View style={styles.appointmentContent}>
                  <View style={styles.appointmentHeader}>
                    <Text style={[styles.appointmentTitle, isDark && styles.appointmentTitleDark]}>
                      {apt.title}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: apt.status === 'confirmed' ? '#10b98120' : '#6b728020' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: apt.status === 'confirmed' ? '#10b981' : '#6b7280' },
                        ]}
                      >
                        {apt.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.appointmentInfo}>
                    <View style={styles.infoRow}>
                      <Clock size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                        {formatTime(apt.start)} - {formatTime(apt.end)}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <User size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                        {apt.client}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <MapPin size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text style={[styles.infoText, isDark && styles.infoTextDark]} numberOfLines={1}>
                        {apt.location}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Briefcase size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                      <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                        {apt.project}
                      </Text>
                    </View>
                  </View>
                  {apt.notes && (
                    <Text style={[styles.notes, isDark && styles.notesDark]}>{apt.notes}</Text>
                  )}
                  <View style={styles.appointmentActions}>
                    <TouchableOpacity style={styles.actionButton}>
                      <Phone size={16} color="#0ea5e9" />
                      <Text style={styles.actionText}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton}>
                      <Mail size={16} color="#0ea5e9" />
                      <Text style={styles.actionText}>Email</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Upcoming */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            Upcoming Appointments
          </Text>
          {appointments
            .filter(apt => new Date(apt.start) > selectedDate)
            .slice(0, 5)
            .map((apt) => (
              <View key={apt.id} style={[styles.upcomingCard, isDark && styles.upcomingCardDark]}>
                <View style={[styles.upcomingIndicator, { backgroundColor: getTypeColor(apt.type) }]} />
                <View style={styles.upcomingContent}>
                  <Text style={[styles.upcomingTitle, isDark && styles.upcomingTitleDark]}>
                    {apt.title}
                  </Text>
                  <Text style={[styles.upcomingDate, isDark && styles.upcomingDateDark]}>
                    {apt.start.toLocaleDateString()} • {formatTime(apt.start)}
                  </Text>
                </View>
              </View>
            ))}
        </View>

        {/* Add Appointment */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.addButton, isDark && styles.addButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.addButtonText, isDark && styles.addButtonTextDark]}>
              New Appointment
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
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 48,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyCardDark: {
    backgroundColor: '#1f2937',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyTextDark: {
    color: '#9ca3af',
  },
  appointmentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  appointmentCardDark: {
    backgroundColor: '#1f2937',
  },
  typeIndicator: {
    width: 4,
  },
  appointmentContent: {
    flex: 1,
    padding: 16,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  appointmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  appointmentTitleDark: {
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
  appointmentInfo: {
    gap: 8,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  infoTextDark: {
    color: '#9ca3af',
  },
  notes: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  notesDark: {
    color: '#9ca3af',
  },
  appointmentActions: {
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
  upcomingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    flexDirection: 'row',
  },
  upcomingCardDark: {
    backgroundColor: '#1f2937',
  },
  upcomingIndicator: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  upcomingContent: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  upcomingTitleDark: {
    color: '#f9fafb',
  },
  upcomingDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  upcomingDateDark: {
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

