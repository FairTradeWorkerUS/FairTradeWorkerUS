// Communication Hub Screen - Mobile
// Enhanced messaging and communication center

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageCircle, Phone, Video, Mail, PaperPlane, Paperclip, Image, FileText, Search, Filter, Star, Archive, Bell, BellOff } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface Conversation {
  id: string;
  participant: string;
  participantRole: 'contractor' | 'homeowner' | 'operator';
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPinned: boolean;
  isArchived: boolean;
  project?: string;
  phone?: string;
  email?: string;
}

export default function CommunicationHubScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'pinned' | 'archived'>('all');

  const conversations: Conversation[] = [
    {
      id: '1',
      participant: 'Sarah Johnson',
      participantRole: 'homeowner',
      lastMessage: 'Thanks for the update! The kitchen looks amazing.',
      lastMessageTime: '2 hours ago',
      unreadCount: 2,
      isPinned: true,
      isArchived: false,
      project: 'Kitchen Remodel - Johnson',
      phone: '(555) 123-4567',
      email: 'sarah@email.com',
    },
    {
      id: '2',
      participant: 'John Martinez',
      participantRole: 'contractor',
      lastMessage: 'Can we schedule the site visit for next week?',
      lastMessageTime: '5 hours ago',
      unreadCount: 0,
      isPinned: false,
      isArchived: false,
      project: 'Roof Replacement - Wilson',
      phone: '(555) 234-5678',
      email: 'john@email.com',
    },
    {
      id: '3',
      participant: 'Mike Chen',
      participantRole: 'contractor',
      lastMessage: 'Electrical work completed. Ready for inspection.',
      lastMessageTime: '1 day ago',
      unreadCount: 1,
      isPinned: false,
      isArchived: false,
      phone: '(555) 345-6789',
      email: 'mike@email.com',
    },
  ];

  const filteredConversations = conversations.filter(conv => {
    if (filterType === 'unread' && conv.unreadCount === 0) return false;
    if (filterType === 'pinned' && !conv.isPinned) return false;
    if (filterType === 'archived' && !conv.isArchived) return false;
    if (searchQuery && !conv.participant.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !conv.project?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalUnread = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <MessageCircle size={32} color="#0ea5e9" />
          <View style={styles.headerText}>
            <Text style={[styles.title, isDark && styles.titleDark]}>Communication Hub</Text>
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              {totalUnread} unread messages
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
              placeholder="Search conversations..."
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            {['All', 'Unread', 'Pinned', 'Archived'].map((filter) => (
              <TouchableOpacity
                key={filter}
                onPress={() => setFilterType(filter === 'All' ? 'all' : filter.toLowerCase() as 'unread' | 'pinned' | 'archived')}
                style={[
                  styles.filterChip,
                  filterType === (filter === 'All' ? 'all' : filter.toLowerCase()) && styles.filterChipSelected,
                  isDark && styles.filterChipDark,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filterType === (filter === 'All' ? 'all' : filter.toLowerCase()) && styles.filterChipTextSelected,
                    isDark && styles.filterChipTextDark,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Conversations */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>
            {filteredConversations.length} Conversations
          </Text>
          {filteredConversations.map((conv) => (
            <TouchableOpacity
              key={conv.id}
              style={[styles.conversationCard, isDark && styles.conversationCardDark]}
            >
              <View style={[styles.avatar, { backgroundColor: '#0ea5e9' }]}>
                <Text style={styles.avatarText}>
                  {conv.participant.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.conversationInfo}>
                <View style={styles.conversationHeader}>
                  <View style={styles.conversationTitleRow}>
                    <Text style={[styles.participantName, isDark && styles.participantNameDark]}>
                      {conv.participant}
                    </Text>
                    {conv.isPinned && <Star size={14} color="#f59e0b" fill="#f59e0b" />}
                  </View>
                  <Text style={[styles.messageTime, isDark && styles.messageTimeDark]}>
                    {conv.lastMessageTime}
                  </Text>
                </View>
                {conv.project && (
                  <Text style={[styles.projectName, isDark && styles.projectNameDark]}>
                    {conv.project}
                  </Text>
                )}
                <Text
                  style={[
                    styles.lastMessage,
                    conv.unreadCount > 0 && styles.lastMessageUnread,
                    isDark && styles.lastMessageDark,
                  ]}
                  numberOfLines={1}
                >
                  {conv.lastMessage}
                </Text>
              </View>
              {conv.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{conv.unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <PushableButton
            onPress={() => {}}
            style={[styles.actionButton, styles.callButton]}
          >
            <Phone size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Call</Text>
          </PushableButton>
          <PushableButton
            onPress={() => {}}
            style={[styles.actionButton, styles.videoButton]}
          >
            <Video size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Video</Text>
          </PushableButton>
          <PushableButton
            onPress={() => {}}
            style={[styles.actionButton, styles.messageButton]}
          >
            <Mail size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Email</Text>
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
  conversationCard: {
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
  conversationCardDark: {
    backgroundColor: '#1f2937',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  conversationInfo: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  participantNameDark: {
    color: '#f9fafb',
  },
  messageTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  messageTimeDark: {
    color: '#9ca3af',
  },
  projectName: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
    marginBottom: 4,
  },
  projectNameDark: {
    color: '#0ea5e9',
  },
  lastMessage: {
    fontSize: 14,
    color: '#6b7280',
  },
  lastMessageDark: {
    color: '#9ca3af',
  },
  lastMessageUnread: {
    fontWeight: '600',
    color: '#111827',
  },
  unreadBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0ea5e9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  unreadText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 32,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
  },
  callButton: {
    backgroundColor: '#10b981',
  },
  videoButton: {
    backgroundColor: '#3b82f6',
  },
  messageButton: {
    backgroundColor: '#0ea5e9',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

