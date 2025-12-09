// Subcontractor Finder Screen - Mobile
// Find and hire subcontractors for projects

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MagnifyingGlass, MapPin, Star, CheckCircle, UserPlus, Phone, Mail, Building, Filter } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Subcontractor {
  id: string;
  name: string;
  businessName: string;
  specialty: string;
  rating: number;
  jobsCompleted: number;
  location: string;
  distance: number;
  hourlyRate: number;
  availability: 'available' | 'busy' | 'unavailable';
  verified: boolean;
  licensed: boolean;
  insured: boolean;
  matchScore: number;
}

export default function SubcontractorFinderScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAvailability, setFilterAvailability] = useState<'all' | 'available' | 'busy'>('all');
  const [sortBy, setSortBy] = useState<'match' | 'rating' | 'distance' | 'rate'>('match');

  const subcontractors: Subcontractor[] = [
    {
      id: '1',
      name: 'Mike Chen',
      businessName: 'Chen Electrical Services',
      specialty: 'Electrical',
      rating: 4.8,
      jobsCompleted: 156,
      location: 'Austin, TX',
      distance: 5.2,
      hourlyRate: 65,
      availability: 'available',
      verified: true,
      licensed: true,
      insured: true,
      matchScore: 95,
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      businessName: 'Johnson Plumbing',
      specialty: 'Plumbing',
      rating: 4.9,
      jobsCompleted: 203,
      location: 'Austin, TX',
      distance: 8.1,
      hourlyRate: 70,
      availability: 'available',
      verified: true,
      licensed: true,
      insured: true,
      matchScore: 92,
    },
    {
      id: '3',
      name: 'David Wilson',
      businessName: 'Wilson HVAC',
      specialty: 'HVAC',
      rating: 4.7,
      jobsCompleted: 128,
      location: 'Round Rock, TX',
      distance: 12.5,
      hourlyRate: 75,
      availability: 'busy',
      verified: true,
      licensed: true,
      insured: true,
      matchScore: 88,
    },
  ];

  const filteredSubcontractors = subcontractors.filter(sub => {
    if (filterAvailability !== 'all' && sub.availability !== filterAvailability) return false;
    if (searchTerm && !sub.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !sub.businessName.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !sub.specialty.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'match': return b.matchScore - a.matchScore;
      case 'rating': return b.rating - a.rating;
      case 'distance': return a.distance - b.distance;
      case 'rate': return a.hourlyRate - b.hourlyRate;
      default: return 0;
    }
  });

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available': return '#10b981';
      case 'busy': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getMatchColor = (score: number) => {
    if (score >= 90) return '#10b981';
    if (score >= 75) return '#f59e0b';
    return '#6b7280';
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <MagnifyingGlass size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Subcontractor Finder</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Find qualified subcontractors for your projects
            </Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.section}>
          <View style={[styles.searchContainer, isDark && styles.searchContainerDark]}>
            <MagnifyingGlass size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
            <TextInput
              style={[styles.searchInput, isDark && styles.searchInputDark]}
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholder="Search by name, specialty, or business..."
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Availability</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['All', 'Available', 'Busy'].map((filter) => (
              <TouchableOpacity
                key={filter}
                onPress={() => setFilterAvailability(filter === 'All' ? 'all' : filter.toLowerCase() as 'available' | 'busy')}
                style={[
                  styles.filterChip,
                  filterAvailability === (filter === 'All' ? 'all' : filter.toLowerCase()) && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterAvailability === (filter === 'All' ? 'all' : filter.toLowerCase()) && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Sort */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Sort By</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['Match', 'Rating', 'Distance', 'Rate'].map((sort) => (
              <TouchableOpacity
                key={sort}
                onPress={() => setSortBy(sort.toLowerCase() as 'match' | 'rating' | 'distance' | 'rate')}
                style={[
                  styles.filterChip,
                  sortBy === sort.toLowerCase() && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    sortBy === sort.toLowerCase() && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {sort}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Results */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredSubcontractors.length} Subcontractors Found
          </Text>
          {filteredSubcontractors.map((sub) => (
            <View key={sub.id} style={[styles.subCard, isDark && styles.subCardDark]}>
              <View style={styles.subHeader}>
                <View style={styles.subInfo}>
                  <View style={styles.subTitleRow}>
                    <Text style={[styles.subName, isDark && styles.subNameDark]}>
                      {sub.name}
                    </Text>
                    {sub.verified && (
                      <CheckCircle size={18} color="#0ea5e9" fill="#0ea5e9" />
                    )}
                  </View>
                  <Text style={[styles.subBusiness, isDark && styles.subBusinessDark]}>
                    {sub.businessName}
                  </Text>
                  <View style={styles.subMeta}>
                    <Star size={14} color="#f59e0b" fill="#f59e0b" />
                    <Text style={[styles.subRating, isDark && styles.subRatingDark]}>
                      {sub.rating} ({sub.jobsCompleted} jobs)
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.matchBadge,
                    { backgroundColor: getMatchColor(sub.matchScore) + '20' },
                  ]}
                >
                  <Text style={[styles.matchText, { color: getMatchColor(sub.matchScore) }]}>
                    {sub.matchScore}% Match
                  </Text>
                </View>
              </View>

              <View style={styles.subDetails}>
                <View style={styles.detailRow}>
                  <Building size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    {sub.specialty}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <MapPin size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    {sub.location} • {sub.distance} mi away
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <DollarSign size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.detailText, isDark && styles.detailTextDark]}>
                    ${sub.hourlyRate}/hr
                  </Text>
                </View>
              </View>

              <View style={styles.badgesRow}>
                {sub.licensed && (
                  <View style={[styles.badge, { backgroundColor: '#10b98120' }]}>
                    <Text style={[styles.badgeText, { color: '#10b981' }]}>Licensed</Text>
                  </View>
                )}
                {sub.insured && (
                  <View style={[styles.badge, { backgroundColor: '#0ea5e920' }]}>
                    <Text style={[styles.badgeText, { color: '#0ea5e9' }]}>Insured</Text>
                  </View>
                )}
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: getAvailabilityColor(sub.availability) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: getAvailabilityColor(sub.availability) },
                    ]}
                  >
                    {sub.availability.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.subActions}>
                <PushableButton
                  onPress={() => {}}
                  style={[styles.actionButton, styles.contactButton]}
                >
                  <Phone size={16} color="#0ea5e9" />
                  <Text style={styles.actionText}>Call</Text>
                </PushableButton>
                <PushableButton
                  onPress={() => {}}
                  style={[styles.actionButton, styles.contactButton]}
                >
                  <Mail size={16} color="#0ea5e9" />
                  <Text style={styles.actionText}>Email</Text>
                </PushableButton>
                <PushableButton
                  onPress={() => {}}
                  style={[styles.actionButton, styles.hireButton]}
                >
                  <UserPlus size={16} color="#ffffff" />
                  <Text style={[styles.actionText, styles.hireText]}>Hire</Text>
                </PushableButton>
              </View>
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
  subCard: {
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
  subCardDark: {
    backgroundColor: '#1f2937',
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  subInfo: {
    flex: 1,
  },
  subTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  subName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  subNameDark: {
    color: '#f9fafb',
  },
  subBusiness: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  subBusinessDark: {
    color: '#9ca3af',
  },
  subMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  subRating: {
    fontSize: 12,
    color: '#6b7280',
  },
  subRatingDark: {
    color: '#9ca3af',
  },
  matchBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  matchText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  subDetails: {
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
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  subActions: {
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
    borderRadius: 8,
  },
  contactButton: {
    backgroundColor: '#eff6ff',
  },
  hireButton: {
    backgroundColor: '#0ea5e9',
  },
  actionText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  hireText: {
    color: '#ffffff',
  },
});

