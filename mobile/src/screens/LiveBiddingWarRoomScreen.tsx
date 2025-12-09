// Live Bidding War Room Screen - Mobile
// Real-time competitive bidding arena

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, useColorScheme, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gavel, Lightning, Trophy, Timer, Users, TrendingUp, Target, Brain, Fire, Crown, Clock, MapPin, DollarSign, Sparkle } from 'lucide-react-native';
import { AnimatedLoader } from '../components/AnimatedLoader';
import { PushableButton } from '../components/PushableButton';

interface LiveBid {
  id: string;
  contractorName: string;
  contractorRating: number;
  amount: number;
  timeline: number;
  timestamp: Date;
  isWinning: boolean;
  aiScore: number;
}

interface LiveAuction {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  estimatedValue: { min: number; max: number };
  currentLowestBid: number | null;
  bids: LiveBid[];
  endTime: Date;
  status: 'upcoming' | 'live' | 'ending_soon' | 'ended';
  viewerCount: number;
  aiInsights: {
    marketRate: number;
    competitionLevel: 'low' | 'medium' | 'high';
    winProbability: number;
    recommendedBid: number;
  };
}

export default function LiveBiddingWarRoomScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [selectedAuction, setSelectedAuction] = useState<LiveAuction | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [timeRemaining, setTimeRemaining] = useState<Record<string, number>>({});

  const auctions: LiveAuction[] = [
    {
      id: '1',
      title: 'Complete Roof Replacement - 2,800 sq ft',
      description: 'Full tear-off and replacement of architectural shingles',
      category: 'Roofing',
      location: 'Austin, TX',
      estimatedValue: { min: 12000, max: 18000 },
      currentLowestBid: 14500,
      bids: [],
      endTime: new Date(Date.now() + 3600000),
      status: 'live',
      viewerCount: 23,
      aiInsights: {
        marketRate: 15200,
        competitionLevel: 'high',
        winProbability: 0,
        recommendedBid: 13800,
      },
    },
    {
      id: '2',
      title: 'HVAC System Upgrade - 4 Ton Unit',
      description: 'Replace existing 20-year-old central AC',
      category: 'HVAC',
      location: 'Phoenix, AZ',
      estimatedValue: { min: 8000, max: 12000 },
      currentLowestBid: 9200,
      bids: [],
      endTime: new Date(Date.now() + 300000),
      status: 'ending_soon',
      viewerCount: 45,
      aiInsights: {
        marketRate: 9500,
        competitionLevel: 'medium',
        winProbability: 35,
        recommendedBid: 8800,
      },
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      const times: Record<string, number> = {};
      auctions.forEach(auction => {
        const remaining = Math.max(0, auction.endTime.getTime() - Date.now());
        times[auction.id] = remaining;
      });
      setTimeRemaining(times);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return '#10b981';
      case 'ending_soon': return '#ef4444';
      case 'upcoming': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const handlePlaceBid = () => {
    if (!bidAmount || !selectedAuction) return;
    const amount = parseFloat(bidAmount);
    if (amount <= (selectedAuction.currentLowestBid || 0)) {
      Alert.alert('Invalid Bid', 'Your bid must be lower than the current lowest bid');
      return;
    }
    Alert.alert('Bid Placed', `Your bid of $${amount.toLocaleString()} has been placed!`);
    setBidAmount('');
  };

  if (loading) {
    return <AnimatedLoader />;
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={[styles.iconContainer, { backgroundColor: '#0ea5e9' }]}>
              <Gavel size={32} color="#ffffff" />
            </View>
            <View style={styles.headerText}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, isDark && styles.titleDark]}>Live Bidding War Room</Text>
                <View style={[styles.liveBadge, { backgroundColor: '#ef4444' }]}>
                  <Lightning size={12} color="#ffffff" />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              </View>
              <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
                Compete in real-time for high-value projects
              </Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Users size={20} color="#0ea5e9" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {auctions.reduce((sum, a) => sum + a.viewerCount, 0)}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Watching</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.statCardDark]}>
            <Trophy size={20} color="#f59e0b" />
            <Text style={[styles.statValue, isDark && styles.statValueDark]}>
              {auctions.filter(a => a.status === 'live').length}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.statLabelDark]}>Live Auctions</Text>
          </View>
        </View>

        {/* Auctions List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Active Auctions</Text>
          {auctions.map((auction) => (
            <TouchableOpacity
              key={auction.id}
              style={[styles.auctionCard, isDark && styles.auctionCardDark]}
              onPress={() => setSelectedAuction(auction)}
            >
              <View style={styles.auctionHeader}>
                <View style={styles.auctionTitleRow}>
                  <Text style={[styles.auctionTitle, isDark && styles.auctionTitleDark]} numberOfLines={1}>
                    {auction.title}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(auction.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[styles.statusText, { color: getStatusColor(auction.status) }]}
                    >
                      {auction.status.replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.auctionCategory, isDark && styles.auctionCategoryDark]}>
                  {auction.category}
                </Text>
              </View>

              <View style={styles.auctionInfo}>
                <View style={styles.infoRow}>
                  <MapPin size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                    {auction.location}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Clock size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                    {formatTime(timeRemaining[auction.id] || 0)} remaining
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Users size={16} color={isDark ? '#9ca3af' : '#6b7280'} />
                  <Text style={[styles.infoText, isDark && styles.infoTextDark]}>
                    {auction.viewerCount} watching
                  </Text>
                </View>
              </View>

              <View style={styles.bidSection}>
                <View style={styles.bidRow}>
                  <Text style={[styles.bidLabel, isDark && styles.bidLabelDark]}>Current Lowest Bid:</Text>
                  <Text style={[styles.bidAmount, isDark && styles.bidAmountDark]}>
                    ${(auction.currentLowestBid || auction.estimatedValue.max).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.bidRow}>
                  <Text style={[styles.bidLabel, isDark && styles.bidLabelDark]}>AI Recommended:</Text>
                  <Text style={[styles.bidRecommended, isDark && styles.bidRecommendedDark]}>
                    ${auction.aiInsights.recommendedBid.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.aiInsights}>
                  <Brain size={14} color="#0ea5e9" />
                  <Text style={[styles.aiText, isDark && styles.aiTextDark]}>
                    {auction.aiInsights.competitionLevel.toUpperCase()} competition • {auction.aiInsights.winProbability}% win chance
                  </Text>
                </View>
              </View>

              <PushableButton
                onPress={() => setSelectedAuction(auction)}
                style={[styles.bidButton, { backgroundColor: getStatusColor(auction.status) }]}
              >
                <Gavel size={18} color="#ffffff" />
                <Text style={styles.bidButtonText}>Place Bid</Text>
              </PushableButton>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Bid Modal */}
      {selectedAuction && (
        <View style={[styles.modal, isDark && styles.modalDark]}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>Place Your Bid</Text>
              <TouchableOpacity onPress={() => setSelectedAuction(null)}>
                <Text style={[styles.closeButton, isDark && styles.closeButtonDark]}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalSubtitle, isDark && styles.modalSubtitleDark]}>
              {selectedAuction.title}
            </Text>
            <View style={styles.bidInputContainer}>
              <Text style={[styles.inputLabel, isDark && styles.inputLabelDark]}>Bid Amount</Text>
              <View style={styles.inputRow}>
                <DollarSign size={24} color={isDark ? '#9ca3af' : '#6b7280'} />
                <TextInput
                  style={[styles.bidInput, isDark && styles.bidInputDark]}
                  value={bidAmount}
                  onChangeText={setBidAmount}
                  keyboardType="numeric"
                  placeholder={selectedAuction.currentLowestBid?.toString() || '0'}
                  placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                />
              </View>
              <Text style={[styles.inputHint, isDark && styles.inputHintDark]}>
                Current lowest: ${(selectedAuction.currentLowestBid || selectedAuction.estimatedValue.max).toLocaleString()}
              </Text>
              <Text style={[styles.inputHint, isDark && styles.inputHintDark]}>
                AI recommends: ${selectedAuction.aiInsights.recommendedBid.toLocaleString()}
              </Text>
            </View>
            <PushableButton
              onPress={handlePlaceBid}
              style={[styles.submitBidButton, { backgroundColor: '#10b981' }]}
            >
              <Gavel size={20} color="#ffffff" />
              <Text style={styles.submitBidText}>Place Bid</Text>
            </PushableButton>
          </View>
        </View>
      )}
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
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  titleDark: {
    color: '#f9fafb',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffffff',
    textTransform: 'uppercase',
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
  auctionCard: {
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
  auctionCardDark: {
    backgroundColor: '#1f2937',
  },
  auctionHeader: {
    marginBottom: 12,
  },
  auctionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  auctionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  auctionTitleDark: {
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
  auctionCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  auctionCategoryDark: {
    color: '#9ca3af',
  },
  auctionInfo: {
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
  bidSection: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  bidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bidLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  bidLabelDark: {
    color: '#9ca3af',
  },
  bidAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  bidAmountDark: {
    color: '#ef4444',
  },
  bidRecommended: {
    fontSize: 18,
    fontWeight: '600',
    color: '#10b981',
  },
  bidRecommendedDark: {
    color: '#10b981',
  },
  aiInsights: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  aiText: {
    fontSize: 12,
    color: '#0ea5e9',
    fontWeight: '500',
  },
  aiTextDark: {
    color: '#0ea5e9',
  },
  bidButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
  },
  bidButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalContentDark: {
    backgroundColor: '#1f2937',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalTitleDark: {
    color: '#f9fafb',
  },
  closeButton: {
    fontSize: 24,
    color: '#6b7280',
  },
  closeButtonDark: {
    color: '#9ca3af',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 24,
  },
  modalSubtitleDark: {
    color: '#9ca3af',
  },
  bidInputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  inputLabelDark: {
    color: '#d1d5db',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  bidInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  bidInputDark: {
    backgroundColor: '#111827',
    borderColor: '#374151',
    color: '#f9fafb',
  },
  inputHint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
  },
  inputHintDark: {
    color: '#9ca3af',
  },
  submitBidButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
  },
  submitBidText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});

