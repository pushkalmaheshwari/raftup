import { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  ActivityIndicator, Alert, TextInput 
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/services/supabase';
import { razorpay } from '@/services/razorpay';
import { useAuthStore } from '@/stores/authStore';
import { 
  COLORS, SPACING, FONT_SIZES, 
  formatCurrency, calculatePoolProgress, calculateEqualSplit
} from '@raftup/shared';
import type { PoolContribution, Profile } from '@raftup/shared';

interface PoolData {
  id: string;
  name: string;
  totalTarget: number;
  collectedAmount: number;
  status: string;
  splitType: string;
  autoRefundIfNotMet: boolean;
  escrowReleaseDate: string | null;
  creatorId: string;
  contributions: (PoolContribution & { user: Profile })[];
}

export default function PoolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, profile } = useAuthStore();
  
  const [pool, setPool] = useState<PoolData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [newPoolName, setNewPoolName] = useState('');

  useEffect(() => {
    if (id) fetchPoolData();
  }, [id]);

  const fetchPoolData = async () => {
    try {
      // Try to find existing pool for this event
      const { data, error } = await supabase
        .from('payment_pools')
        .select(`
          *,
          contributions:pool_contributions(
            *,
            user:profiles(*)
          )
        `)
        .eq('event_id', id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setPool({
          id: data.id,
          name: data.name,
          totalTarget: data.total_target,
          collectedAmount: data.collected_amount,
          status: data.status,
          splitType: data.split_type,
          autoRefundIfNotMet: data.auto_refund_if_not_met,
          escrowReleaseDate: data.escrow_release_date,
          creatorId: data.creator_id,
          contributions: data.contributions || [],
        });
      } else {
        setShowCreatePool(true);
      }
    } catch (err) {
      console.error('Error fetching pool:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const createPool = async () => {
    if (!id || !user) return;
    setIsLoading(true);

    try {
      // Get event details first
      const { data: event } = await supabase
        .from('events')
        .select('title, base_price, min_participants, start_date')
        .eq('id', id)
        .single();

      if (!event) throw new Error('Event not found');

      // Create pool
      const { data: newPool, error } = await supabase
        .from('payment_pools')
        .insert({
          event_id: id,
          creator_id: user.id,
          name: newPoolName || `Pool for ${event.title}`,
          total_target: event.base_price * event.min_participants,
          split_type: 'equal',
          auto_refund_if_not_met: true,
          escrow_release_date: event.start_date,
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as first contributor
      await supabase.from('pool_contributions').insert({
        pool_id: newPool.id,
        user_id: user.id,
        amount_assigned: event.base_price,
      });

      setShowCreatePool(false);
      await fetchPoolData();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create pool');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async (contribution: PoolContribution) => {
    if (!pool || !profile || !user) return;
    setIsPaying(true);

    try {
      const amountDue = contribution.amountAssigned - (contribution.amountPaid || 0);
      
      const result = await razorpay.payPoolContribution({
        contribution: { ...contribution, amountAssigned: amountDue },
        poolName: pool.name || 'Payment Pool',
        user: {
          id: user.id,
          name: profile.displayName || 'User',
          email: user.email,
          phone: profile.emergencyContactPhone || '',
        },
      });

      if (result.success) {
        Alert.alert('Success', 'Payment completed!');
        await fetchPoolData();
      } else {
        Alert.alert('Payment Failed', result.error || 'Please try again');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setIsPaying(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (showCreatePool) {
    return (
      <>
        <Stack.Screen options={{ title: 'Create Pool' }} />
        <View style={styles.container}>
          <View style={styles.createCard}>
            <Text style={styles.emoji}>💰</Text>
            <Text style={styles.title}>Start a Payment Pool</Text>
            <Text style={styles.subtitle}>
              Split the cost with friends! Create a pool and invite others.
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Pool name (optional)"
              placeholderTextColor={COLORS.textSecondary}
              value={newPoolName}
              onChangeText={setNewPoolName}
            />
            
            <TouchableOpacity style={styles.primaryButton} onPress={createPool}>
              <Text style={styles.primaryButtonText}>Create Pool</Text>
            </TouchableOpacity>
          </View>
        </View>
      </>
    );
  }

  if (!pool) {
    return (
      <View style={styles.centered}>
        <Text>Pool not found</Text>
      </View>
    );
  }

  const progress = calculatePoolProgress(pool.collectedAmount, pool.totalTarget);
  const myContribution = pool.contributions?.find(c => c.userId === user?.id);

  return (
    <>
      <Stack.Screen options={{ title: pool.name || 'Payment Pool' }} />
      
      <ScrollView style={styles.container}>
        {/* Progress Section */}
        <View style={styles.progressCard}>
          <Text style={styles.poolName}>{pool.name}</Text>
          
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          </View>
          
          <View style={styles.progressStats}>
            <Text style={styles.collected}>{formatCurrency(pool.collectedAmount)}</Text>
            <Text style={styles.progressPercent}>{progress}%</Text>
            <Text style={styles.target}>{formatCurrency(pool.totalTarget)}</Text>
          </View>
        </View>

        {/* My Contribution */}
        {myContribution && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Share</Text>
            <View style={styles.contributionCard}>
              <View>
                <Text style={styles.amount}>
                  {formatCurrency(myContribution.amountAssigned)}
                </Text>
                <Text style={styles.status}>
                  {myContribution.status === 'paid' ? '✅ Paid' : '⏳ Pending'}
                </Text>
              </View>
              
              {myContribution.status !== 'paid' && (
                <TouchableOpacity 
                  style={styles.payButton}
                  onPress={() => handlePayment(myContribution)}
                  disabled={isPaying}
                >
                  {isPaying ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.payButtonText}>Pay Now</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Contributors */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Contributors ({pool.contributions?.length || 0})
          </Text>
          
          {pool.contributions?.map((c) => (
            <View key={c.id} style={styles.contributorRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {c.user?.displayName?.[0] || '?'}
                </Text>
              </View>
              <View style={styles.contributorInfo}>
                <Text style={styles.contributorName}>
                  {c.user?.displayName || 'Anonymous'}
                  {c.userId === user?.id && ' (You)'}
                </Text>
                <Text style={styles.contributorAmount}>
                  {formatCurrency(c.amountAssigned)}
                </Text>
              </View>
              <Ionicons 
                name={c.status === 'paid' ? 'checkmark-circle' : 'time-outline'} 
                size={20} 
                color={c.status === 'paid' ? COLORS.success : COLORS.warning} 
              />
            </View>
          ))}
        </View>

        {/* Info Notice */}
        <View style={styles.notice}>
          <Ionicons name="shield-checkmark" size={20} color={COLORS.primary} />
          <Text style={styles.noticeText}>
            Funds are held in escrow until the event. Auto-refund if cancelled.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </>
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
  createCard: {
    margin: SPACING.lg,
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    fontSize: FONT_SIZES.md,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  progressCard: {
    margin: SPACING.md,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  poolName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginBottom: SPACING.md,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  collected: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  progressPercent: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  target: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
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
  contributionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
  },
  amount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  status: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  payButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
  },
  payButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  contributorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  contributorInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  contributorName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  contributorAmount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  notice: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    margin: SPACING.md,
    padding: SPACING.md,
    borderRadius: 12,
    gap: SPACING.sm,
  },
  noticeText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
});
