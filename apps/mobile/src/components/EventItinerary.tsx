import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES } from '@raftup/shared';
import { db } from '@/services/supabase';

interface ItineraryStop {
    id: string;
    stopOrder: number;
    scheduledTime: string;
    title: string;
    description?: string;
    stopType: 'meeting' | 'activity' | 'meal' | 'rest' | 'end';
    locationName?: string;
    latitude?: number;
    longitude?: number;
    durationMinutes?: number;
}

interface EventItineraryProps {
    eventId: string;
}

// Demo itinerary data when no DB data available
function getDemoItinerary(): ItineraryStop[] {
    const baseTime = new Date();
    baseTime.setHours(7, 0, 0, 0);

    return [
        {
            id: '1',
            stopOrder: 1,
            scheduledTime: baseTime.toISOString(),
            title: 'Meet at Rishikesh Bus Stand',
            description: 'Gather at the main bus stand. Look for the RaftUp banner!',
            stopType: 'meeting',
            locationName: 'Rishikesh ISBT Bus Stand',
            latitude: 30.0869,
            longitude: 78.2676,
            durationMinutes: 30,
        },
        {
            id: '2',
            stopOrder: 2,
            scheduledTime: new Date(baseTime.getTime() + 30 * 60000).toISOString(),
            title: 'Drive to Shivpuri',
            description: 'Scenic 1-hour drive along the Ganges to the put-in point.',
            stopType: 'activity',
            durationMinutes: 60,
        },
        {
            id: '3',
            stopOrder: 3,
            scheduledTime: new Date(baseTime.getTime() + 90 * 60000).toISOString(),
            title: 'Safety Briefing & Equipment',
            description: 'Professional guides will fit your gear and explain safety procedures.',
            stopType: 'activity',
            locationName: 'Shivpuri Camp',
            durationMinutes: 30,
        },
        {
            id: '4',
            stopOrder: 4,
            scheduledTime: new Date(baseTime.getTime() + 120 * 60000).toISOString(),
            title: 'Rafting Adventure Begins!',
            description: 'Hit the rapids! 16km of exciting Class III white water.',
            stopType: 'activity',
            durationMinutes: 180,
        },
        {
            id: '5',
            stopOrder: 5,
            scheduledTime: new Date(baseTime.getTime() + 300 * 60000).toISOString(),
            title: 'Lunch at Riverside',
            description: 'Delicious local meal with stunning river views.',
            stopType: 'meal',
            locationName: 'Riverside Camp',
            durationMinutes: 45,
        },
        {
            id: '6',
            stopOrder: 6,
            scheduledTime: new Date(baseTime.getTime() + 345 * 60000).toISOString(),
            title: 'Return to Rishikesh',
            description: 'Transport back to the starting point.',
            stopType: 'end',
            durationMinutes: 30,
        },
    ];
}

export function EventItinerary({ eventId }: EventItineraryProps) {
    const [stops, setStops] = useState<ItineraryStop[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(true);

    useEffect(() => {
        fetchItinerary();
    }, [eventId]);

    const fetchItinerary = async () => {
        try {
            const { data, error } = await db.itinerary.getByEvent(eventId);
            if (error || !data || data.length === 0) {
                setStops(getDemoItinerary());
            } else {
                setStops(data as ItineraryStop[]);
            }
        } catch (err) {
            console.log('Using demo itinerary');
            setStops(getDemoItinerary());
        } finally {
            setLoading(false);
        }
    };

    const getStopIcon = (type: string): string => {
        switch (type) {
            case 'meeting': return 'flag';
            case 'activity': return 'flash';
            case 'meal': return 'restaurant';
            case 'rest': return 'cafe';
            case 'end': return 'checkmark-circle';
            default: return 'ellipse';
        }
    };

    const getStopColor = (type: string): string => {
        switch (type) {
            case 'meeting': return COLORS.success;
            case 'activity': return COLORS.primary;
            case 'meal': return COLORS.secondary;
            case 'rest': return '#9b59b6';
            case 'end': return COLORS.success;
            default: return COLORS.textSecondary;
        }
    };

    const formatTime = (isoString: string): string => {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    const openMaps = (stop: ItineraryStop) => {
        if (stop.latitude && stop.longitude) {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${stop.latitude},${stop.longitude}&destination_place_id=${encodeURIComponent(stop.locationName || '')}`;
            Linking.openURL(url);
        } else if (stop.locationName) {
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.locationName)}`;
            Linking.openURL(url);
        }
    };

    if (loading) {
        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trip Itinerary</Text>
                <ActivityIndicator color={COLORS.primary} />
            </View>
        );
    }

    if (stops.length === 0) {
        return null;
    }

    return (
        <View style={styles.section}>
            <TouchableOpacity style={styles.header} onPress={() => setExpanded(!expanded)}>
                <View style={styles.headerLeft}>
                    <Ionicons name="list" size={20} color={COLORS.primary} />
                    <Text style={styles.sectionTitle}>Trip Itinerary</Text>
                </View>
                <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={COLORS.textSecondary}
                />
            </TouchableOpacity>

            {expanded && (
                <View style={styles.timeline}>
                    {stops.map((stop, index) => (
                        <View key={stop.id} style={styles.stopItem}>
                            {/* Timeline connector */}
                            <View style={styles.connector}>
                                <View style={[styles.dot, { backgroundColor: getStopColor(stop.stopType) }]}>
                                    <Ionicons
                                        name={getStopIcon(stop.stopType) as any}
                                        size={14}
                                        color="#fff"
                                    />
                                </View>
                                {index < stops.length - 1 && <View style={styles.line} />}
                            </View>

                            {/* Stop content */}
                            <View style={styles.stopContent}>
                                <View style={styles.stopHeader}>
                                    <Text style={styles.stopTime}>{formatTime(stop.scheduledTime)}</Text>
                                    {stop.durationMinutes && (
                                        <Text style={styles.stopDuration}>{stop.durationMinutes} min</Text>
                                    )}
                                </View>
                                <Text style={styles.stopTitle}>{stop.title}</Text>
                                {stop.description && (
                                    <Text style={styles.stopDescription}>{stop.description}</Text>
                                )}
                                {stop.locationName && (
                                    <TouchableOpacity
                                        style={styles.locationButton}
                                        onPress={() => openMaps(stop)}
                                    >
                                        <Ionicons name="navigate" size={14} color={COLORS.primary} />
                                        <Text style={styles.locationText}>{stop.locationName}</Text>
                                        <Ionicons name="open-outline" size={12} color={COLORS.primary} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '600',
        color: COLORS.text,
    },
    timeline: {
        paddingTop: SPACING.sm,
    },
    stopItem: {
        flexDirection: 'row',
        minHeight: 80,
    },
    connector: {
        width: 40,
        alignItems: 'center',
    },
    dot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    line: {
        width: 2,
        flex: 1,
        backgroundColor: COLORS.border,
        marginTop: -4,
    },
    stopContent: {
        flex: 1,
        paddingLeft: SPACING.sm,
        paddingBottom: SPACING.lg,
    },
    stopHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: 4,
    },
    stopTime: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: COLORS.primary,
    },
    stopDuration: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textSecondary,
        backgroundColor: COLORS.surface,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    stopTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    stopDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        lineHeight: 20,
        marginBottom: 8,
    },
    locationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    locationText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.primary,
        fontWeight: '500',
    },
});

export default EventItinerary;
