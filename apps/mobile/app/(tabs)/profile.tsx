import { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Alert, ActivityIndicator 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { db } from '@/services/supabase';
import { 
  COLORS, SPACING, FONT_SIZES, 
  formatCurrency, getInitials, BADGES
} from '@raftup/shared';
import type { BookingWithDetails, UserBadge } from '@raftup/shared';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, isAuthenticated, signOut, isLoading } = useAuthStore();
  
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchUserData();
    } else {
      setLoadingData(false);
    }
  }, [isAuthenticated, user]);

  const fetchUserData = async () => {
    if (!user) return;
    
    try {
      // Fetch bookings
      const { data: bookingsData } = await db.bookings.list(user.id);
      setBookings(bookingsData || []);
      
      // Fetch badges - would need to add this to db service
      // For now, using empty array
      setBadges([]);
    } catch (err) {
      console.error('Error fetching user data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/welcome');
          }
        }
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.notLoggedIn}>
          <Ionicons name="person-circle-outline" size={80} color={COLORS.textSecondary} />
          <Text style={styles.notLoggedInTitle}>Not Logged In</Text>
          <Text style={styles.notLoggedInText}>
            Sign in to view your profile, bookings, and badges
          </Text>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const upcomingBookings = bookings.filter(
    b => b.status === 'confirmed' && new Date(b.event?.startDate) > new Date()
  );

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {profile?.avatarUrl ? (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(profile.displayName || 'U')}
              </Text>
            </View>
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(profile?.displayName || user?.email || 'U')}
              </Text>
            </View>
          )}
          <TouchableOpacity style={styles.editAvatarButton}>
            <Ionicons name="camera" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.name}>{profile?.displayName || 'User'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        
        {profile?.experienceLevel && (
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>
              {profile.experienceLevel.charAt(0).toUpperCase() + profile.experienceLevel.slice(1)} Rafter
            </Text>
          </View>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile?.totalEvents || 0}</Text>
          <Text style={styles.statLabel}>Events</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile?.totalRiverKm || 0}</Text>
          <Text style={styles.statLabel}>River km</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{badges.length}</Text>
          <Text style={styles.statLabel}>Badges</Text>
        </View>
      </View>

      {/* Upcoming Bookings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Trips</Text>
        {loadingData ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : upcomingBookings.length > 0 ? (
          upcomingBookings.map((booking) => (
            <TouchableOpacity 
              key={booking.id}
              style={styles.bookingCard}
              onPress={() => router.push(`/event/${booking.eventId}`)}
            >
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingTitle}>{booking.event?.title}</Text>
                <Text style={styles.bookingDate}>
                  {new Date(booking.event?.startDate).toLocaleDateString()}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No upcoming trips</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.exploreLink}>Explore events →</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Badges Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.badgesRow}>
            {BADGES.slice(0, 5).map((badge) => {
              const earned = badges.some(b => b.badgeType === badge.type);
              return (
                <View 
                  key={badge.type} 
                  style={[styles.badgeItem, !earned && styles.badgeItemLocked]}
                >
                  <Text style={styles.badgeEmoji}>{badge.icon}</Text>
                  <Text style={styles.badgeName} numberOfLines={1}>{badge.name}</Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Menu Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>
        
        <MenuItem 
          icon="person-outline" 
          label="Edit Profile" 
          onPress={() => {}}
        />
        <MenuItem 
          icon="card-outline" 
          label="Payment Methods" 
          onPress={() => {}}
        />
        <MenuItem 
          icon="notifications-outline" 
          label="Notifications" 
          onPress={() => {}}
        />
        <MenuItem 
          icon="shield-checkmark-outline" 
          label="Emergency Contacts" 
          onPress={() => {}}
        />
        <MenuItem 
          icon="help-circle-outline" 
          label="Help & Support" 
          onPress={() => {}}
        />
        <MenuItem 
          icon="document-text-outline" 
          label="Terms & Privacy" 
          onPress={() => {}}
        />
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function MenuItem({ icon, label, onPress }: { 
  icon: string; 
  label: string; 
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon as any} size={22} color={COLORS.text} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  notLoggedIn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  notLoggedInTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  notLoggedInText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.secondary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  name: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  email: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  levelBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
    marginTop: SPACING.sm,
  },
  levelText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginTop: 2,
    paddingVertical: SPACING.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  section: {
    padding: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  seeAll: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
  },
  bookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  bookingDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  emptyText: {
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  exploreLink: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  badgeItem: {
    width: 70,
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  badgeItemLocked: {
    opacity: 0.4,
  },
  badgeEmoji: {
    fontSize: 28,
  },
  badgeName: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
    marginTop: 4,
    textAlign: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  menuLabel: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginLeft: SPACING.md,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
    gap: SPACING.sm,
  },
  signOutText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
