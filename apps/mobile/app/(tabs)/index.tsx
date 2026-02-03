import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '@/services/supabase';
import { COLORS, SPACING, FONT_SIZES, formatDate, formatCurrency, getDifficultyColor } from '@raftup/shared';
import type { EventWithOrganizer } from '@raftup/shared';

export default function HomeScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<EventWithOrganizer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data, error } = await db.events.list({ status: 'published', limit: 10 });
      if (error) throw error;
      setEvents(data || []);
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchEvents();
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
      }
    >
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>Ready for your{'\n'}next adventure? 🌊</Text>
        <TouchableOpacity 
          style={styles.exploreButton}
          onPress={() => router.push('/(tabs)/explore')}
        >
          <Text style={styles.exploreButtonText}>Explore Events</Text>
        </TouchableOpacity>
      </View>

      {/* Upcoming Events */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.seeAllText}>See All →</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading events...</Text>
          </View>
        ) : events.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No upcoming events</Text>
            <Text style={styles.emptySubtext}>Check back later or create your own!</Text>
          </View>
        ) : (
          <FlatList
            horizontal
            data={events}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.eventsList}
            renderItem={({ item }) => (
              <EventCard event={item} onPress={() => router.push(`/event/${item.id}`)} />
            )}
          />
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <QuickActionButton 
            emoji="🗺️" 
            label="Find Rivers" 
            onPress={() => router.push('/(tabs)/explore')}
          />
          <QuickActionButton 
            emoji="💰" 
            label="My Pools" 
            onPress={() => router.push('/(tabs)/profile')}
          />
          <QuickActionButton 
            emoji="⚠️" 
            label="Report Hazard" 
            onPress={() => {}}
          />
          <QuickActionButton 
            emoji="📊" 
            label="Water Levels" 
            onPress={() => {}}
          />
        </View>
      </View>

      {/* Safety Reminder */}
      <View style={styles.safetyCard}>
        <Text style={styles.safetyEmoji}>🛡️</Text>
        <View style={styles.safetyContent}>
          <Text style={styles.safetyTitle}>Safety First</Text>
          <Text style={styles.safetyText}>
            Always check water conditions before your trip
          </Text>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

function EventCard({ event, onPress }: { event: EventWithOrganizer; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.eventCard} onPress={onPress}>
      <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(event.difficultyLevel) }]}>
        <Text style={styles.difficultyText}>Class {event.difficultyLevel}</Text>
      </View>
      
      <Text style={styles.eventTitle} numberOfLines={2}>{event.title}</Text>
      <Text style={styles.eventRiver}>{event.riverName}</Text>
      <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
      
      <View style={styles.eventFooter}>
        <Text style={styles.eventPrice}>{formatCurrency(event.basePrice)}</Text>
        <Text style={styles.eventSpots}>
          {event.maxParticipants - (event.currentParticipants || 0)} spots left
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function QuickActionButton({ emoji, label, onPress }: { 
  emoji: string; 
  label: string; 
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <Text style={styles.quickActionEmoji}>{emoji}</Text>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  heroSection: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: SPACING.md,
  },
  exploreButton: {
    backgroundColor: '#fff',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  exploreButtonText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: FONT_SIZES.md,
  },
  section: {
    padding: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  seeAllText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
  },
  loadingContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    color: COLORS.textSecondary,
  },
  eventsList: {
    gap: SPACING.md,
  },
  eventCard: {
    width: 220,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginRight: SPACING.md,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: SPACING.sm,
  },
  difficultyText: {
    color: '#fff',
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  eventTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  eventRiver: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  eventDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventPrice: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  eventSpots: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  quickAction: {
    width: '47%',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  quickActionEmoji: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  quickActionLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  safetyCard: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    marginHorizontal: SPACING.lg,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  safetyEmoji: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  safetyContent: {
    flex: 1,
  },
  safetyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.success,
  },
  safetyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
});
