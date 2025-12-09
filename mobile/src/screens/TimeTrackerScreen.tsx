// Time Tracker Screen - Mobile
// Track billable hours and earnings

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Play, Pause, Stop, Plus, Calendar, Briefcase, DollarSign, TrendingUp } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface TimeEntry {
  id: string;
  project: string;
  task: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in seconds
  hourlyRate: number;
  notes: string;
  billable: boolean;
}

export default function TimeTrackerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([
    {
      id: '1',
      project: 'Kitchen Remodel - Johnson',
      task: 'Demolition',
      startTime: new Date('2025-01-15T08:00:00'),
      endTime: new Date('2025-01-15T12:30:00'),
      duration: 16200, // 4.5 hours
      hourlyRate: 75,
      notes: 'Removed old cabinets and fixtures',
      billable: true,
    },
  ]);

  const projects = [
    'Kitchen Remodel - Johnson',
    'Roof Replacement - Wilson',
    'Bathroom Renovation - Smith',
  ];

  const tasks = [
    'Demolition',
    'Electrical Work',
    'Plumbing',
    'Carpentry',
    'Painting',
    'Cleanup',
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setIsRunning(true);
    setCurrentTime(0);
    setCurrentEntry({
      id: Date.now().toString(),
      project: selectedProject,
      task: selectedTask,
      startTime: new Date(),
      duration: 0,
      hourlyRate: 75,
      notes: '',
      billable: true,
    });
  };

  const stopTimer = () => {
    setIsRunning(false);
    if (currentEntry) {
      const entry: TimeEntry = {
        ...currentEntry,
        endTime: new Date(),
        duration: currentTime,
      };
      setTimeEntries([entry, ...timeEntries]);
      setCurrentEntry(null);
      setCurrentTime(0);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const totalHours = timeEntries.reduce((sum, entry) => sum + entry.duration, 0) / 3600;
  const totalEarnings = timeEntries
    .filter(entry => entry.billable)
    .reduce((sum, entry) => sum + (entry.duration / 3600) * entry.hourlyRate, 0);

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Clock size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Time Tracker</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Track billable hours and earnings
            </Text>
          </View>
        </View>

        {/* Timer */}
        <View style={[styles.timerCard, isDark && styles.timerCardDark]}>
          <Text style={[styles.timerLabel, isDark && styles.timerLabelDark]}>Current Session</Text>
          <Text style={[styles.timerDisplay, isDark && styles.timerDisplayDark]}>
            {formatTime(currentTime)}
          </Text>
          {currentEntry && (
            <View style={styles.timerInfo}>
              <Text style={[styles.timerInfoText, isDark && styles.timerInfoTextDark]}>
                {currentEntry.project} - {currentEntry.task}
              </Text>
            </View>
          )}
          <View style={styles.timerControls}>
            {!isRunning ? (
              <PushableButton onPress={startTimer} style={styles.startButton}>
                <Play size={20} color="#ffffff" />
                <Text style={styles.buttonText}>Start</Text>
              </PushableButton>
            ) : (
              <>
                <PushableButton onPress={pauseTimer} style={styles.pauseButton}>
                  <Pause size={20} color="#ffffff" />
                  <Text style={styles.buttonText}>Pause</Text>
                </PushableButton>
                <PushableButton onPress={stopTimer} style={styles.stopButton}>
                  <Stop size={20} color="#ffffff" />
                  <Text style={styles.buttonText}>Stop</Text>
                </PushableButton>
              </>
            )}
          </View>
        </View>

        {/* Project/Task Selection */}
        {!isRunning && (
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Select Project & Task</Text>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, isDark && styles.labelDark]}>Project</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
                {projects.map((project) => (
                  <TouchableOpacity
                    key={project}
                    onPress={() => setSelectedProject(project)}
                    style={[
                      styles.chip,
                      selectedProject === project && styles.chipSelected,
                      isDark && styles.chipDark,
                      selectedProject === project && isDark && styles.chipSelectedDark,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedProject === project && styles.chipTextSelected,
                        isDark && styles.chipTextDark,
                      ]}
                    >
                      {project}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, isDark && styles.labelDark]}>Task</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
                {tasks.map((task) => (
                  <TouchableOpacity
                    key={task}
                    onPress={() => setSelectedTask(task)}
                    style={[
                      styles.chip,
                      selectedTask === task && styles.chipSelected,
                      isDark && styles.chipDark,
                      selectedTask === task && isDark && styles.chipSelectedDark,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedTask === task && styles.chipTextSelected,
                        isDark && styles.chipTextDark,
                      ]}
                    >
                      {task}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Clock size={24} color="#0ea5e9" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {totalHours.toFixed(1)}h
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Hours</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <DollarSign size={24} color="#10b981" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              ${totalEarnings.toFixed(2)}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Earnings</Text>
          </View>
        </View>

        {/* Time Entries */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Recent Entries</Text>
          {timeEntries.map((entry) => (
            <View key={entry.id} style={[styles.entryCard, isDark && styles.entryCardDark]}>
              <View style={styles.entryHeader}>
                <View>
                  <Text style={[styles.entryProject, isDark && styles.entryProjectDark]}>
                    {entry.project}
                  </Text>
                  <Text style={[styles.entryTask, isDark && styles.entryTaskDark]}>{entry.task}</Text>
                </View>
                <View style={styles.entryDuration}>
                  <Text style={[styles.entryDurationText, isDark && styles.entryDurationTextDark]}>
                    {formatTime(entry.duration)}
                  </Text>
                  {entry.billable && (
                    <Text style={[styles.entryEarnings, isDark && styles.entryEarningsDark]}>
                      ${((entry.duration / 3600) * entry.hourlyRate).toFixed(2)}
                    </Text>
                  )}
                </View>
              </View>
              {entry.notes && (
                <Text style={[styles.entryNotes, isDark && styles.entryNotesDark]}>{entry.notes}</Text>
              )}
            </View>
          ))}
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
  timerCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timerCardDark: {
    backgroundColor: '#1f2937',
  },
  timerLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  timerLabelDark: {
    color: '#9ca3af',
  },
  timerDisplay: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#0ea5e9',
    fontFamily: 'monospace',
    marginBottom: 16,
  },
  timerDisplayDark: {
    color: '#0ea5e9',
  },
  timerInfo: {
    marginBottom: 20,
  },
  timerInfoText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  timerInfoTextDark: {
    color: '#9ca3af',
  },
  timerControls: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  startButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#10b981',
  },
  pauseButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f59e0b',
  },
  stopButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionDark: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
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
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  labelDark: {
    color: '#d1d5db',
  },
  chipContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipDark: {
    backgroundColor: '#111827',
    borderColor: '#374151',
  },
  chipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#0ea5e9',
  },
  chipSelectedDark: {
    backgroundColor: '#1e3a5f',
    borderColor: '#0ea5e9',
  },
  chipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  chipTextDark: {
    color: '#d1d5db',
  },
  chipTextSelected: {
    color: '#0ea5e9',
    fontWeight: '600',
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
  },
  statLabelDark: {
    color: '#9ca3af',
  },
  entryCard: {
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
  entryCardDark: {
    backgroundColor: '#1f2937',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  entryProject: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  entryProjectDark: {
    color: '#f9fafb',
  },
  entryTask: {
    fontSize: 14,
    color: '#6b7280',
  },
  entryTaskDark: {
    color: '#9ca3af',
  },
  entryDuration: {
    alignItems: 'flex-end',
  },
  entryDurationText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0ea5e9',
  },
  entryDurationTextDark: {
    color: '#0ea5e9',
  },
  entryEarnings: {
    fontSize: 14,
    fontWeight: '500',
    color: '#10b981',
    marginTop: 4,
  },
  entryEarningsDark: {
    color: '#10b981',
  },
  entryNotes: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  entryNotesDark: {
    color: '#9ca3af',
  },
});

