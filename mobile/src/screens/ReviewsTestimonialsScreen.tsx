// Reviews & Testimonials Screen - Mobile
// View and manage reviews and testimonials

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Star, Quotes, CheckCircle, User, Calendar, ThumbsUp, Share, TrendingUp, Medal, Shield, Briefcase } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';

interface Review {
  id: string;
  contractorName: string;
  homeownerName: string;
  homeownerVerified: boolean;
  rating: number;
  reviewText: string;
  projectType: string;
  projectValue: number;
  date: string;
  helpful: number;
  verified: boolean;
  response?: {
    contractorName: string;
    text: string;
    date: string;
  };
}

export default function ReviewsTestimonialsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [filterRating, setFilterRating] = useState('all');

  const reviews: Review[] = [
    {
      id: '1',
      contractorName: 'ABC Construction',
      homeownerName: 'Sarah M.',
      homeownerVerified: true,
      rating: 5,
      reviewText: 'Absolutely outstanding work! ABC Construction completed our kitchen remodel ahead of schedule and the quality exceeded our expectations.',
      projectType: 'Kitchen Remodel',
      projectValue: 45000,
      date: '2025-01-15',
      helpful: 23,
      verified: true,
      response: {
        contractorName: 'ABC Construction',
        text: 'Thank you so much, Sarah! It was a pleasure working with you.',
        date: '2025-01-16',
      },
    },
    {
      id: '2',
      contractorName: 'Luxury Builders',
      homeownerName: 'Michael C.',
      homeownerVerified: true,
      rating: 4,
      reviewText: 'Great work on our bathroom renovation. Professional team and good communication throughout the project.',
      projectType: 'Bathroom Renovation',
      projectValue: 28000,
      date: '2025-01-10',
      helpful: 15,
      verified: true,
    },
  ];

  const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const totalReviews = reviews.length;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={16}
        color={i < rating ? '#f59e0b' : isDark ? '#6b7280' : '#d1d5db'}
        fill={i < rating ? '#f59e0b' : 'none'}
      />
    ));
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Star size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Reviews & Testimonials</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              {totalReviews} reviews • {averageRating.toFixed(1)} average rating
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <View style={styles.ratingDisplay}>
              <Text style={[styles.ratingValue, isDark && styles.ratingValueDark]}>
                {averageRating.toFixed(1)}
              </Text>
              <View style={styles.starsRow}>{renderStars(Math.round(averageRating))}</View>
            </View>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Average Rating</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>{totalReviews}</Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Total Reviews</Text>
          </View>
        </View>

        {/* Reviews List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            Recent Reviews
          </Text>
          {reviews.map((review) => (
            <View key={review.id} style={[styles.reviewCard, isDark && styles.reviewCardDark]}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewerInfo}>
                  <View style={[styles.avatar, { backgroundColor: '#0ea5e9' }]}>
                    <User size={20} color="#ffffff" />
                  </View>
                  <View style={styles.reviewerDetails}>
                    <View style={styles.reviewerNameRow}>
                      <Text style={[styles.reviewerName, isDark && styles.reviewerNameDark]}>
                        {review.homeownerName}
                      </Text>
                      {review.homeownerVerified && (
                        <CheckCircle size={16} color="#0ea5e9" fill="#0ea5e9" />
                      )}
                    </View>
                    <View style={styles.starsRow}>{renderStars(review.rating)}</View>
                  </View>
                </View>
                {review.verified && (
                  <View style={[styles.verifiedBadge, { backgroundColor: '#10b98120' }]}>
                    <Shield size={12} color="#10b981" />
                    <Text style={[styles.verifiedText, { color: '#10b981' }]}>Verified</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.reviewText, isDark && styles.reviewTextDark]}>
                {review.reviewText}
              </Text>

              <View style={styles.reviewMeta}>
                <View style={styles.metaRow}>
                  <Briefcase size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                    {review.projectType}
                  </Text>
                  <Text style={[styles.metaSeparator, isDark && styles.metaSeparatorDark]}>•</Text>
                  <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                    ${(review.projectValue / 1000).toFixed(0)}K project
                  </Text>
                </View>
                <View style={styles.metaRow}>
                  <Calendar size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                    {review.date}
                  </Text>
                </View>
              </View>

              {review.response && (
                <View style={[styles.responseCard, isDark && styles.responseCardDark]}>
                  <Text style={[styles.responseTitle, isDark && styles.responseTitleDark]}>
                    Response from {review.response.contractorName}
                  </Text>
                  <Text style={[styles.responseText, isDark && styles.responseTextDark]}>
                    {review.response.text}
                  </Text>
                </View>
              )}

              <View style={styles.reviewActions}>
                <TouchableOpacity style={styles.actionButton}>
                  <ThumbsUp size={16} color="#0ea5e9" />
                  <Text style={styles.actionText}>Helpful ({review.helpful})</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Share size={16} color="#0ea5e9" />
                  <Text style={styles.actionText}>Share</Text>
                </TouchableOpacity>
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
  ratingDisplay: {
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  ratingValueDark: {
    color: '#f9fafb',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  statValueDark: {
    color: '#f9fafb',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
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
  reviewCard: {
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
  reviewCardDark: {
    backgroundColor: '#1f2937',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewerDetails: {
    flex: 1,
  },
  reviewerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  reviewerNameDark: {
    color: '#f9fafb',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  reviewText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewTextDark: {
    color: '#f9fafb',
  },
  reviewMeta: {
    gap: 6,
    marginBottom: 12,
    paddingLeft: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  responseCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#0ea5e9',
  },
  responseCardDark: {
    backgroundColor: '#111827',
  },
  responseTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0ea5e9',
    marginBottom: 4,
  },
  responseTitleDark: {
    color: '#0ea5e9',
  },
  responseText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  responseTextDark: {
    color: '#f9fafb',
  },
  reviewActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
});

