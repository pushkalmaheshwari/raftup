import { useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  TextInput, Alert, ActivityIndicator 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';
import { 
  COLORS, SPACING, FONT_SIZES, 
  INDIAN_RIVERS, DIFFICULTY_LEVELS 
} from '@raftup/shared';
import type { DifficultyLevel } from '@raftup/shared';

export default function CreateScreen() {
  const router = useRouter();
  const { user, profile, isAuthenticated } = useAuthStore();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    riverName: '',
    riverSection: '',
    state: '',
    startDate: '',
    startTime: '',
    durationHours: '4',
    difficultyLevel: 'II' as DifficultyLevel,
    minParticipants: '4',
    maxParticipants: '12',
    basePrice: '',
    meetingAddress: '',
  });

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRiverSelect = (riverName: string) => {
    const river = INDIAN_RIVERS.find(r => r.name === riverName);
    setFormData(prev => ({
      ...prev,
      riverName,
      state: river?.state || '',
      riverSection: '',
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Please enter an event title');
      return false;
    }
    if (!formData.riverName) {
      Alert.alert('Error', 'Please select a river');
      return false;
    }
    if (!formData.startDate || !formData.startTime) {
      Alert.alert('Error', 'Please enter start date and time');
      return false;
    }
    if (!formData.basePrice || isNaN(Number(formData.basePrice))) {
      Alert.alert('Error', 'Please enter a valid price');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!isAuthenticated || !user) {
      Alert.alert('Login Required', 'Please login to create events');
      router.push('/(auth)/login');
      return;
    }

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
      const endDateTime = new Date(startDateTime.getTime() + Number(formData.durationHours) * 60 * 60 * 1000);

      const { data, error } = await supabase
        .from('events')
        .insert({
          organizer_id: user.id,
          title: formData.title,
          description: formData.description,
          river_name: formData.riverName,
          river_section: formData.riverSection,
          state: formData.state,
          start_date: startDateTime.toISOString(),
          end_date: endDateTime.toISOString(),
          estimated_duration_hours: Number(formData.durationHours),
          difficulty_level: formData.difficultyLevel,
          min_participants: Number(formData.minParticipants),
          max_participants: Number(formData.maxParticipants),
          base_price: Number(formData.basePrice),
          meeting_address: formData.meetingAddress,
          status: 'draft',
        })
        .select()
        .single();

      if (error) throw error;

      Alert.alert(
        'Event Created!',
        'Your event has been saved as a draft. Would you like to publish it now?',
        [
          { text: 'Keep as Draft', style: 'cancel' },
          { 
            text: 'Publish', 
            onPress: async () => {
              await supabase
                .from('events')
                .update({ status: 'published', published_at: new Date().toISOString() })
                .eq('id', data.id);
              router.push(`/event/${data.id}`);
            }
          }
        ]
      );

      // Reset form
      setFormData({
        title: '',
        description: '',
        riverName: '',
        riverSection: '',
        state: '',
        startDate: '',
        startTime: '',
        durationHours: '4',
        difficultyLevel: 'II',
        minParticipants: '4',
        maxParticipants: '12',
        basePrice: '',
        meetingAddress: '',
      });
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create event');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.notLoggedIn}>
        <Ionicons name="add-circle-outline" size={64} color={COLORS.textSecondary} />
        <Text style={styles.notLoggedInTitle}>Create Events</Text>
        <Text style={styles.notLoggedInText}>
          Login to create and manage your rafting events
        </Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.loginButtonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const selectedRiver = INDIAN_RIVERS.find(r => r.name === formData.riverName);
  const sections = selectedRiver?.sections || [];
  const difficulties = Object.keys(DIFFICULTY_LEVELS) as DifficultyLevel[];

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Create Event</Text>
        <Text style={styles.headerSubtitle}>Share your rafting adventure</Text>
      </View>

      <View style={styles.form}>
        {/* Basic Info */}
        <Text style={styles.sectionTitle}>Basic Information</Text>
        
        <Text style={styles.label}>Event Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Weekend Rafting at Rishikesh"
          placeholderTextColor={COLORS.textSecondary}
          value={formData.title}
          onChangeText={(v) => updateField('title', v)}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Tell participants what to expect..."
          placeholderTextColor={COLORS.textSecondary}
          value={formData.description}
          onChangeText={(v) => updateField('description', v)}
          multiline
          numberOfLines={4}
        />

        {/* Location */}
        <Text style={styles.sectionTitle}>Location</Text>
        
        <Text style={styles.label}>River *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.riverName}
            onValueChange={handleRiverSelect}
            style={styles.picker}
          >
            <Picker.Item label="Select a river" value="" />
            {INDIAN_RIVERS.map((river) => (
              <Picker.Item key={river.name} label={`${river.name} (${river.state})`} value={river.name} />
            ))}
          </Picker>
        </View>

        {sections.length > 0 && (
          <>
            <Text style={styles.label}>Section</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.riverSection}
                onValueChange={(v) => updateField('riverSection', v)}
                style={styles.picker}
              >
                <Picker.Item label="Select a section" value="" />
                {sections.map((section) => (
                  <Picker.Item 
                    key={section.name} 
                    label={`${section.name} (Class ${section.difficulty})`} 
                    value={section.name} 
                  />
                ))}
              </Picker>
            </View>
          </>
        )}

        <Text style={styles.label}>Meeting Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Where should participants meet?"
          placeholderTextColor={COLORS.textSecondary}
          value={formData.meetingAddress}
          onChangeText={(v) => updateField('meetingAddress', v)}
        />

        {/* Schedule */}
        <Text style={styles.sectionTitle}>Schedule</Text>
        
        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Date *</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={COLORS.textSecondary}
              value={formData.startDate}
              onChangeText={(v) => updateField('startDate', v)}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Time *</Text>
            <TextInput
              style={styles.input}
              placeholder="HH:MM"
              placeholderTextColor={COLORS.textSecondary}
              value={formData.startTime}
              onChangeText={(v) => updateField('startTime', v)}
            />
          </View>
        </View>

        <Text style={styles.label}>Duration (hours)</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.durationHours}
            onValueChange={(v) => updateField('durationHours', v)}
            style={styles.picker}
          >
            {[2, 3, 4, 5, 6, 8, 10, 12].map((h) => (
              <Picker.Item key={h} label={`${h} hours`} value={String(h)} />
            ))}
          </Picker>
        </View>

        {/* Details */}
        <Text style={styles.sectionTitle}>Event Details</Text>
        
        <Text style={styles.label}>Difficulty Level</Text>
        <View style={styles.difficultyOptions}>
          {difficulties.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.difficultyOption,
                formData.difficultyLevel === level && styles.difficultyOptionSelected
              ]}
              onPress={() => updateField('difficultyLevel', level)}
            >
              <Text style={[
                styles.difficultyText,
                formData.difficultyLevel === level && styles.difficultyTextSelected
              ]}>
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Min Participants</Text>
            <TextInput
              style={styles.input}
              placeholder="4"
              placeholderTextColor={COLORS.textSecondary}
              value={formData.minParticipants}
              onChangeText={(v) => updateField('minParticipants', v)}
              keyboardType="number-pad"
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Max Participants</Text>
            <TextInput
              style={styles.input}
              placeholder="12"
              placeholderTextColor={COLORS.textSecondary}
              value={formData.maxParticipants}
              onChangeText={(v) => updateField('maxParticipants', v)}
              keyboardType="number-pad"
            />
          </View>
        </View>

        {/* Pricing */}
        <Text style={styles.sectionTitle}>Pricing</Text>
        
        <Text style={styles.label}>Price per Person (₹) *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 2500"
          placeholderTextColor={COLORS.textSecondary}
          value={formData.basePrice}
          onChangeText={(v) => updateField('basePrice', v)}
          keyboardType="number-pad"
        />

        {/* Submit */}
        <TouchableOpacity 
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Create Event</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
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
    padding: SPACING.lg,
    backgroundColor: COLORS.primary,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255,255,255,0.8)',
  },
  form: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfField: {
    flex: 1,
  },
  difficultyOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  difficultyOption: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  difficultyOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#E3F2FD',
  },
  difficultyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  difficultyTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 8,
    marginTop: SPACING.xl,
    gap: SPACING.sm,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
