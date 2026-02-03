import { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  TextInput, RefreshControl, ActivityIndicator, Modal 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db } from '@/services/supabase';
import { 
  COLORS, SPACING, FONT_SIZES, INDIAN_RIVERS, DIFFICULTY_LEVELS,
  formatDate, formatCurrency, getDifficultyColor 
} from '@raftup/shared';
import type { EventWithOrganizer, DifficultyLevel } from '@raftup/shared';

export default function ExploreScreen() {
  const router = useRouter();
  
  const [events, setEvents] = useState<EventWithOrganizer[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventWithOrganizer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRiver, setSelectedRiver] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      const { data, error } = await db.events.list({ status: 'published', limit: 50 });
      if (error) throw error;
      setEvents(data || []);
      setFilteredEvents(data || []);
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

  // Apply filters
  useEffect(() => {
    let result = [...events];
    
    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        e => e.title.toLowerCase().includes(query) ||
             e.riverName.toLowerCase().includes(query) ||
             e.state?.toLowerCase().includes(query)
      );
    }
    
    // River filter
    if (selectedRiver) {
      result = result.filter(e => e.riverName === selectedRiver);
    }
    
    // Difficulty filter
    if (selectedDifficulty) {
      result = result.filter(e => e.difficultyLevel === selectedDifficulty);
    }
    
    // State filter
    if (selectedState) {
      result = result.filter(e => e.state === selectedState);
    }
    
    setFilteredEvents(result);
  }, [events, searchQuery, selectedRiver, selectedDifficulty, selectedState]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchEvents();
  }, []);

  const clearFilters = () => {
    setSelectedRiver(null);
    setSelectedDifficulty(null);
    setSelectedState(null);
    setSearchQuery('');
  };

  const activeFiltersCount = [selectedRiver, selectedDifficulty, selectedState].filter(Boolean).length;

  const uniqueStates = [...new Set(INDIAN_RIVERS.map(r => r.state))];
  const uniqueRivers = INDIAN_RIVERS.map(r => r.name);

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search events, rivers..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
        
        <TouchableOpacity 
          style={[styles.filterButton, activeFiltersCount > 0 && styles.filterButtonActive]}
          onPress={() => setShowFilters(true)}
        >
          <Ionicons 
            name="options" 
            size={20} 
            color={activeFiltersCount > 0 ? '#fff' : COLORS.primary} 
          />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filters Pills */}
      {activeFiltersCount > 0 && (
        <View style={styles.activeFilters}>
          {selectedRiver && (
            <FilterPill 
              label={selectedRiver} 
              onRemove={() => setSelectedRiver(null)} 
            />
          )}
          {selectedDifficulty && (
            <FilterPill 
              label={`Class ${selectedDifficulty}`} 
              onRemove={() => setSelectedDifficulty(null)} 
            />
          )}
          {selectedState && (
            <FilterPill 
              label={selectedState} 
              onRemove={() => setSelectedState(null)} 
            />
          )}
          <TouchableOpacity onPress={clearFilters}>
            <Text style={styles.clearAllText}>Clear all</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Results Count */}
      <Text style={styles.resultsCount}>
        {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''} found
      </Text>

      {/* Events List */}
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <EventListItem 
              event={item} 
              onPress={() => router.push(`/event/${item.id}`)} 
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyTitle}>No events found</Text>
              <Text style={styles.emptySubtext}>
                Try adjusting your filters or search query
              </Text>
              {activeFiltersCount > 0 && (
                <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
                  <Text style={styles.clearButtonText}>Clear Filters</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        rivers={uniqueRivers}
        states={uniqueStates}
        selectedRiver={selectedRiver}
        selectedDifficulty={selectedDifficulty}
        selectedState={selectedState}
        onSelectRiver={setSelectedRiver}
        onSelectDifficulty={setSelectedDifficulty}
        onSelectState={setSelectedState}
        onClear={clearFilters}
      />
    </View>
  );
}

function EventListItem({ event, onPress }: { event: EventWithOrganizer; onPress: () => void }) {
  const spotsLeft = event.maxParticipants - (event.currentParticipants || 0);
  const isAlmostFull = spotsLeft <= 3;

  return (
    <TouchableOpacity style={styles.eventCard} onPress={onPress}>
      <View style={styles.eventHeader}>
        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(event.difficultyLevel) }]}>
          <Text style={styles.difficultyText}>Class {event.difficultyLevel}</Text>
        </View>
        <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
      </View>
      
      <Text style={styles.eventTitle}>{event.title}</Text>
      
      <View style={styles.eventInfo}>
        <View style={styles.infoItem}>
          <Ionicons name="water" size={16} color={COLORS.primary} />
          <Text style={styles.infoText}>{event.riverName}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="location" size={16} color={COLORS.textSecondary} />
          <Text style={styles.infoText}>{event.state}</Text>
        </View>
      </View>
      
      <View style={styles.eventFooter}>
        <Text style={styles.eventPrice}>{formatCurrency(event.basePrice)}</Text>
        <Text style={[styles.spotsText, isAlmostFull && styles.spotsTextWarning]}>
          {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} left
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <View style={styles.filterPill}>
      <Text style={styles.filterPillText}>{label}</Text>
      <TouchableOpacity onPress={onRemove}>
        <Ionicons name="close" size={16} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
}

function FilterModal({
  visible,
  onClose,
  rivers,
  states,
  selectedRiver,
  selectedDifficulty,
  selectedState,
  onSelectRiver,
  onSelectDifficulty,
  onSelectState,
  onClear,
}: {
  visible: boolean;
  onClose: () => void;
  rivers: string[];
  states: string[];
  selectedRiver: string | null;
  selectedDifficulty: DifficultyLevel | null;
  selectedState: string | null;
  onSelectRiver: (river: string | null) => void;
  onSelectDifficulty: (diff: DifficultyLevel | null) => void;
  onSelectState: (state: string | null) => void;
  onClear: () => void;
}) {
  const difficulties: DifficultyLevel[] = ['I', 'II', 'III', 'IV', 'V'];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Difficulty */}
          <Text style={styles.filterLabel}>Difficulty</Text>
          <View style={styles.filterOptions}>
            {difficulties.map((diff) => (
              <TouchableOpacity
                key={diff}
                style={[
                  styles.filterOption,
                  selectedDifficulty === diff && styles.filterOptionSelected,
                  { borderColor: getDifficultyColor(diff) }
                ]}
                onPress={() => onSelectDifficulty(selectedDifficulty === diff ? null : diff)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedDifficulty === diff && { color: getDifficultyColor(diff) }
                ]}>
                  Class {diff}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* River */}
          <Text style={styles.filterLabel}>River</Text>
          <View style={styles.filterOptions}>
            {rivers.map((river) => (
              <TouchableOpacity
                key={river}
                style={[
                  styles.filterOption,
                  selectedRiver === river && styles.filterOptionSelected
                ]}
                onPress={() => onSelectRiver(selectedRiver === river ? null : river)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedRiver === river && styles.filterOptionTextSelected
                ]}>
                  {river}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* State */}
          <Text style={styles.filterLabel}>State</Text>
          <View style={styles.filterOptions}>
            {states.map((state) => (
              <TouchableOpacity
                key={state}
                style={[
                  styles.filterOption,
                  selectedState === state && styles.filterOptionSelected
                ]}
                onPress={() => onSelectState(selectedState === state ? null : state)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedState === state && styles.filterOptionTextSelected
                ]}>
                  {state}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Actions */}
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.clearFiltersButton} onPress={onClear}>
              <Text style={styles.clearFiltersText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={onClose}>
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  activeFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
    alignItems: 'center',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 16,
    gap: 4,
  },
  filterPillText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
  },
  clearAllText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  resultsCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  eventCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  difficultyBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 4,
  },
  difficultyText: {
    color: '#fff',
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  eventDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  eventTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  eventInfo: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  eventPrice: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  spotsText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  spotsTextWarning: {
    color: COLORS.secondary,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  clearButton: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  filterLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  filterOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  filterOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#E3F2FD',
  },
  filterOptionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  filterOptionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  clearFiltersButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  clearFiltersText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  applyButton: {
    flex: 2,
    paddingVertical: SPACING.md,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
