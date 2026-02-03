import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Image
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';
import { EventItinerary } from '@/components/EventItinerary';
import { WaiverModal, WaiverStatus } from '@/components/WaiverModal';
import {
  COLORS, SPACING, FONT_SIZES,
  formatDate, formatTime, formatCurrency, getDifficultyColor, getDifficultyInfo,
  formatDistance
} from '@raftup/shared';
import type { EventWithOrganizer } from '@raftup/shared';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  const [event, setEvent] = useState<EventWithOrganizer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [showWaiverModal, setShowWaiverModal] = useState(false);
  const [waiverSigned, setWaiverSigned] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    if (!id) return;

    try {
      const { data, error } = await db.events.get(id);
      if (error) throw error;
      setEvent(data as EventWithOrganizer);
    } catch (err) {
      console.error('Error fetching event:', err);
      Alert.alert('Error', 'Failed to load event details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBook = async () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login Required',
        'Please login to book this event',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/(auth)/login') }
        ]
      );
      return;
    }

    // Navigate to booking/pool screen
    router.push({
      pathname: '/pool/[id]',
      params: { id: event!.id, eventTitle: event!.title }
    });
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Event not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const spotsLeft = event.maxParticipants - (event.currentParticipants || 0);
  const difficultyInfo = getDifficultyInfo(event.difficultyLevel);
  const isFull = spotsLeft <= 0;

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerTransparent: true,
          headerTintColor: '#fff',
        }}
      />

      <ScrollView style={styles.container} bounces={false}>
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          {event.coverImageUrl ? (
            <Image source={{ uri: event.coverImageUrl }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]}>
              <Text style={styles.heroEmoji}>🌊</Text>
            </View>
          )}
          <View style={styles.heroOverlay} />

          <View style={styles.heroContent}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(event.difficultyLevel) }]}>
              <Text style={styles.difficultyText}>Class {event.difficultyLevel}</Text>
            </View>
            <Text style={styles.heroTitle}>{event.title}</Text>
            <View style={styles.heroMeta}>
              <Ionicons name="water" size={16} color="#fff" />
              <Text style={styles.heroMetaText}>{event.riverName}</Text>
              <Text style={styles.heroMetaDot}>•</Text>
              <Ionicons name="location" size={16} color="#fff" />
              <Text style={styles.heroMetaText}>{event.state}</Text>
            </View>
          </View>
        </View>

        {/* Quick Info Cards */}
        <View style={styles.quickInfo}>
          <InfoCard
            icon="calendar"
            label="Date"
            value={formatDate(event.startDate)}
          />
          <InfoCard
            icon="time"
            label="Duration"
            value={`${event.estimatedDurationHours}h`}
          />
          <InfoCard
            icon="people"
            label="Spots Left"
            value={`${spotsLeft}/${event.maxParticipants}`}
            highlight={spotsLeft <= 3}
          />
        </View>

        {/* Waiver Modal */}
        <WaiverModal
          visible={showWaiverModal}
          onClose={() => setShowWaiverModal(false)}
          onSigned={() => setWaiverSigned(true)}
          eventTitle={event.title}
          organizerName={event.organizer?.organizationName || event.organizer?.displayName}
        />

        {/* Waiver Status */}
        <View style={styles.section}>
          <WaiverStatus
            isSigned={waiverSigned}
            onPress={() => setShowWaiverModal(true)}
          />
        </View>

        {/* Price & Book Section */}
        <View style={styles.priceSection}>
          <View>
            <Text style={styles.priceLabel}>Price per person</Text>
            <Text style={styles.price}>{formatCurrency(event.basePrice)}</Text>
            {event.earlyBirdPrice && new Date() < new Date(event.earlyBirdDeadline!) && (
              <Text style={styles.earlyBird}>
                Early bird: {formatCurrency(event.earlyBirdPrice)}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.bookButton, (isFull || !waiverSigned) && styles.bookButtonDisabled]}
            onPress={handleBook}
            disabled={isFull || !waiverSigned}
          >
            <Text style={styles.bookButtonText}>
              {isFull ? 'Fully Booked' : waiverSigned ? 'Book Now' : 'Sign Waiver First'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About This Trip</Text>
          <Text style={styles.description}>{event.description}</Text>
        </View>

        {/* Trip Itinerary */}
        {id && <EventItinerary eventId={id} />}

        {/* Difficulty Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Difficulty Level</Text>
          <View style={[styles.difficultyCard, { borderColor: getDifficultyColor(event.difficultyLevel) }]}>
            <View style={styles.difficultyHeader}>
              <View style={[styles.difficultyBadgeLarge, { backgroundColor: getDifficultyColor(event.difficultyLevel) }]}>
                <Text style={styles.difficultyBadgeText}>Class {event.difficultyLevel}</Text>
              </View>
              <Text style={styles.difficultyLabel}>{difficultyInfo?.label}</Text>
            </View>
            <Text style={styles.difficultyDescription}>{difficultyInfo?.description}</Text>
          </View>
        </View>

        {/* Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Schedule</Text>
          <View style={styles.scheduleItem}>
            <Ionicons name="flag" size={20} color={COLORS.success} />
            <View style={styles.scheduleText}>
              <Text style={styles.scheduleLabel}>Start</Text>
              <Text style={styles.scheduleValue}>
                {formatDate(event.startDate)} at {formatTime(event.startDate)}
              </Text>
            </View>
          </View>
          <View style={styles.scheduleItem}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
            <View style={styles.scheduleText}>
              <Text style={styles.scheduleLabel}>End</Text>
              <Text style={styles.scheduleValue}>
                {formatDate(event.endDate)} at {formatTime(event.endDate)}
              </Text>
            </View>
          </View>
          {event.meetingAddress && (
            <View style={styles.scheduleItem}>
              <Ionicons name="location" size={20} color={COLORS.secondary} />
              <View style={styles.scheduleText}>
                <Text style={styles.scheduleLabel}>Meeting Point</Text>
                <Text style={styles.scheduleValue}>{event.meetingAddress}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Requirements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Requirements</Text>
          <View style={styles.requirements}>
            <RequirementItem
              icon="person"
              label="Minimum Age"
              value={`${event.minAge}+ years`}
            />
            {event.swimmingRequired && (
              <RequirementItem
                icon="water"
                label="Swimming"
                value="Required"
              />
            )}
            {event.experienceRequired && (
              <RequirementItem
                icon="trophy"
                label="Experience"
                value={event.experienceRequired}
              />
            )}
          </View>
        </View>

        {/* What's Included */}
        {event.equipmentProvided && event.equipmentProvided.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What's Included</Text>
            <View style={styles.includedList}>
              {event.equipmentProvided.map((item, index) => (
                <View key={index} style={styles.includedItem}>
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                  <Text style={styles.includedText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Organizer */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Organized By</Text>
          <View style={styles.organizerCard}>
            <View style={styles.organizerAvatar}>
              <Text style={styles.organizerInitial}>
                {event.organizer?.displayName?.[0] || 'O'}
              </Text>
            </View>
            <View style={styles.organizerInfo}>
              <Text style={styles.organizerName}>
                {event.organizer?.displayName || 'Organizer'}
              </Text>
              {event.organizer?.organizationName && (
                <Text style={styles.organizerOrg}>{event.organizer.organizationName}</Text>
              )}
              {event.organizer?.isVerifiedOrganizer && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />
                  <Text style={styles.verifiedText}>Verified Organizer</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Safety Notice */}
        <View style={styles.safetyNotice}>
          <Ionicons name="shield-checkmark" size={24} color={COLORS.success} />
          <View style={styles.safetyContent}>
            <Text style={styles.safetyTitle}>Safety First</Text>
            <Text style={styles.safetyText}>
              All participants must sign a digital waiver before the trip. Life jackets and helmets are provided.
            </Text>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Fixed Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomPrice}>{formatCurrency(event.basePrice)}</Text>
          <Text style={styles.bottomPriceLabel}>per person</Text>
        </View>
        <TouchableOpacity
          style={[styles.bottomBookButton, isFull && styles.bookButtonDisabled]}
          onPress={handleBook}
          disabled={isFull}
        >
          <Text style={styles.bottomBookButtonText}>
            {isFull ? 'Fully Booked' : 'Book Now'}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

function InfoCard({ icon, label, value, highlight }: {
  icon: string;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.infoCard}>
      <Ionicons name={icon as any} size={20} color={highlight ? COLORS.secondary : COLORS.primary} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, highlight && styles.infoValueHighlight]}>{value}</Text>
    </View>
  );
}

function RequirementItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.requirementItem}>
      <Ionicons name={icon as any} size={18} color={COLORS.textSecondary} />
      <Text style={styles.requirementLabel}>{label}:</Text>
      <Text style={styles.requirementValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  backButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  backButtonText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
  },
  heroContainer: {
    height: 280,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroEmoji: {
    fontSize: 64,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  heroContent: {
    position: 'absolute',
    bottom: SPACING.lg,
    left: SPACING.lg,
    right: SPACING.lg,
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
  heroTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: SPACING.xs,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroMetaText: {
    color: '#fff',
    fontSize: FONT_SIZES.sm,
  },
  heroMetaDot: {
    color: '#fff',
    marginHorizontal: 4,
  },
  quickInfo: {
    flexDirection: 'row',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  infoCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  infoValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoValueHighlight: {
    color: COLORS.secondary,
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    borderRadius: 12,
  },
  priceLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  price: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  earlyBird: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
  },
  bookButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: 8,
  },
  bookButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  section: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    lineHeight: 24,
  },
  difficultyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    borderLeftWidth: 4,
  },
  difficultyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  difficultyBadgeLarge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 4,
  },
  difficultyBadgeText: {
    color: '#fff',
    fontWeight: '600',
  },
  difficultyLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  difficultyDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  scheduleText: {
    flex: 1,
  },
  scheduleLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  scheduleValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  requirements: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  requirementLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  requirementValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '500',
  },
  includedList: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
  },
  includedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  includedText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  organizerCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    alignItems: 'center',
  },
  organizerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  organizerInitial: {
    color: '#fff',
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
  },
  organizerInfo: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  organizerName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  organizerOrg: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  verifiedText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
  },
  safetyNotice: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    margin: SPACING.md,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  safetyContent: {
    flex: 1,
  },
  safetyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.success,
    marginBottom: 4,
  },
  safetyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    paddingBottom: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomPrice: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  bottomPriceLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  bottomBookButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    borderRadius: 8,
  },
  bottomBookButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
