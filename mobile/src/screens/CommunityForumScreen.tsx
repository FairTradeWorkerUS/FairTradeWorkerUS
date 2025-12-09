// Community Forum Screen - Mobile
// Community discussions and Q&A

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageCircle, Plus, Search, Fire, Clock, User, ThumbsUp, MessageSquare, Pin, Lock, TrendingUp, Eye, ArrowRight } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface ForumTopic {
  id: string;
  title: string;
  author: string;
  authorRole: 'contractor' | 'homeowner' | 'operator';
  category: string;
  replies: number;
  views: number;
  likes: number;
  lastActivity: string;
  pinned: boolean;
  locked: boolean;
  tags: string[];
  excerpt: string;
  isHot: boolean;
}

export default function CommunityForumScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const topics: ForumTopic[] = [
    {
      id: '1',
      title: 'Best practices for creating winning bids?',
      author: 'John Martinez',
      authorRole: 'contractor',
      category: 'business',
      replies: 45,
      views: 1234,
      likes: 89,
      lastActivity: '2 hours ago',
      pinned: true,
      locked: false,
      tags: ['bidding', 'business', 'tips'],
      excerpt: 'I\'ve been using FairTradeWorker for 6 months and want to share what I\'ve learned...',
      isHot: true,
    },
    {
      id: '2',
      title: 'How to handle difficult clients?',
      author: 'Sarah Johnson',
      authorRole: 'contractor',
      category: 'general',
      replies: 32,
      views: 856,
      likes: 67,
      lastActivity: '5 hours ago',
      pinned: false,
      locked: false,
      tags: ['clients', 'communication'],
      excerpt: 'Looking for advice on managing challenging client relationships...',
      isHot: true,
    },
    {
      id: '3',
      title: 'Tax deductions for contractors - what can I claim?',
      author: 'Mike Chen',
      authorRole: 'contractor',
      category: 'business',
      replies: 28,
      views: 567,
      likes: 43,
      lastActivity: '1 day ago',
      pinned: false,
      locked: false,
      tags: ['tax', 'deductions', 'business'],
      excerpt: 'Comprehensive guide to tax deductions available to contractors...',
      isHot: false,
    },
  ];

  const categories = ['All', 'General', 'Business', 'Technical', 'Q&A'];

  const filteredTopics = topics.filter(topic => {
    if (selectedCategory !== 'all' && topic.category !== selectedCategory.toLowerCase()) return false;
    if (searchQuery && !topic.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !topic.excerpt.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <MessageCircle size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Community Forum</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              Connect, learn, and share with the community
            </Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.section}>
          <View style={[styles.searchContainer, isDark && styles.searchContainerDark]}>
            <Search size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
            <TextInput
              style={[styles.searchInput, isDark && styles.searchInputDark]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search topics..."
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category === 'All' ? 'all' : category.toLowerCase())}
                style={[
                  styles.categoryChip,
                  selectedCategory === (category === 'All' ? 'all' : category.toLowerCase()) && styles.categoryChipSelected,
                  isDark && styles.categoryChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === (category === 'All' ? 'all' : category.toLowerCase()) && styles.categoryChipTextSelected,
                    isDark && styles.categoryChipTextDark,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Topics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredTopics.length} Topics
          </Text>
          {filteredTopics.map((topic) => (
            <TouchableOpacity
              key={topic.id}
              style={[styles.topicCard, isDark && styles.topicCardDark]}
            >
              <View style={styles.topicHeader}>
                <View style={styles.topicTitleRow}>
                  {topic.pinned && <Pin size={16} color="#f59e0b" fill="#f59e0b" />}
                  {topic.locked && <Lock size={16} color={isDark ? '#9ca3af' : '#6b7280'} />}
                  {topic.isHot && (
                    <View style={styles.hotBadge}>
                      <Fire size={12} color="#ef4444" fill="#ef4444" />
                    </View>
                  )}
                  <Text style={[styles.topicTitle, isDark && styles.topicTitleDark]} numberOfLines={2}>
                    {topic.title}
                  </Text>
                </View>
              </View>

              <Text style={[styles.topicExcerpt, isDark && styles.topicExcerptDark]} numberOfLines={2}>
                {topic.excerpt}
              </Text>

              <View style={styles.topicMeta}>
                <View style={styles.metaRow}>
                  <User size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                    {topic.author}
                  </Text>
                  <Text style={[styles.metaSeparator, isDark && styles.metaSeparatorDark]}>•</Text>
                  <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                    {topic.category}
                  </Text>
                </View>
                <View style={styles.metaRow}>
                  <Clock size={14} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                    {topic.lastActivity}
                  </Text>
                </View>
              </View>

              <View style={styles.topicStats}>
                <View style={styles.statItem}>
                  <MessageSquare size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.statText, isDark && styles.statTextDark]}>
                    {topic.replies}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Eye size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.statText, isDark && styles.statTextDark]}>
                    {topic.views}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <ThumbsUp size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.statText, isDark && styles.statTextDark]}>
                    {topic.likes}
                  </Text>
                </View>
                {topic.tags.length > 0 && (
                  <View style={styles.tagsContainer}>
                    {topic.tags.slice(0, 2).map((tag, index) => (
                      <View key={index} style={[styles.tag, isDark && styles.tagDark]}>
                        <Text style={[styles.tagText, isDark && styles.tagTextDark]}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* New Topic */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.newTopicButton, isDark && styles.newTopicButtonDark]}
          >
            <Plus size={20} color="#0ea5e9" />
            <Text style={[styles.newTopicText, isDark && styles.newTopicTextDark]}>
              New Topic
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
  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  categoryChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  categoryChipSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#0ea5e9',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  categoryChipTextDark: {
    color: '#d1d5db',
  },
  categoryChipTextSelected: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
  topicCard: {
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
  topicCardDark: {
    backgroundColor: '#1f2937',
  },
  topicHeader: {
    marginBottom: 8,
  },
  topicTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  hotBadge: {
    padding: 2,
  },
  topicTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  topicTitleDark: {
    color: '#f9fafb',
  },
  topicExcerpt: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  topicExcerptDark: {
    color: '#9ca3af',
  },
  topicMeta: {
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
  topicStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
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
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statTextDark: {
    color: '#9ca3af',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 'auto',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#f3f4f6',
  },
  tagDark: {
    backgroundColor: '#111827',
  },
  tagText: {
    fontSize: 10,
    color: '#6b7280',
    fontWeight: '500',
  },
  tagTextDark: {
    color: '#9ca3af',
  },
  actionsContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  newTopicButton: {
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
  newTopicButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#0ea5e9',
  },
  newTopicText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  newTopicTextDark: {
    color: '#0ea5e9',
  },
});

