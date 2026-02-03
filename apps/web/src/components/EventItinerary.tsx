import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface ItineraryStop {
    id: string;
    stop_order: number;
    stop_type: 'assembly' | 'travel' | 'activity' | 'meal' | 'accommodation' | 'rest' | 'photo' | 'end';
    title: string;
    description?: string;
    address?: string;
    place_name?: string;
    scheduled_time?: string;
    duration_minutes?: number;
    icon?: string;
    notes?: string;
    location?: { lat: number; lng: number };
}

interface EventItineraryProps {
    eventId: string;
    showMap?: boolean;
}

const STOP_ICONS: Record<string, string> = {
    assembly: '📍',
    travel: '🚐',
    activity: '🚣',
    meal: '🍕',
    accommodation: '🏨',
    rest: '☕',
    photo: '📸',
    end: '🏁',
};

const STOP_COLORS: Record<string, string> = {
    assembly: '#10b981',
    travel: '#6b7280',
    activity: '#0077b6',
    meal: '#f59e0b',
    accommodation: '#8b5cf6',
    rest: '#ec4899',
    photo: '#14b8a6',
    end: '#ef4444',
};

export function EventItinerary({ eventId, showMap = true }: EventItineraryProps) {
    const [stops, setStops] = useState<ItineraryStop[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchItinerary() {
            const { data, error } = await supabase
                .from('event_itinerary_stops')
                .select('*')
                .eq('event_id', eventId)
                .order('stop_order', { ascending: true });

            if (error) {
                console.error('Error fetching itinerary:', error);
                // Use demo data if table doesn't exist yet
                setStops(getDemoItinerary());
            } else if (data && data.length > 0) {
                setStops(data);
            } else {
                // Show demo itinerary for events without stops
                setStops(getDemoItinerary());
            }
            setLoading(false);
        }

        fetchItinerary();
    }, [eventId]);

    const formatTime = (time?: string) => {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    const getGoogleMapsUrl = (address?: string, placeName?: string) => {
        const query = encodeURIComponent(placeName || address || '');
        return `https://www.google.com/maps/search/?api=1&query=${query}`;
    };

    if (loading) {
        return (
            <div className="itinerary-loading">
                <div className="spinner"></div>
                <p>Loading itinerary...</p>
            </div>
        );
    }

    return (
        <div className="event-itinerary">
            <h3 className="itinerary-title">📋 Trip Itinerary</h3>

            <div className="itinerary-timeline">
                {stops.map((stop, index) => (
                    <div
                        key={stop.id}
                        className="itinerary-stop"
                        style={{ '--stop-color': STOP_COLORS[stop.stop_type] } as React.CSSProperties}
                    >
                        {/* Timeline connector */}
                        <div className="stop-connector">
                            <div className="stop-dot" style={{ background: STOP_COLORS[stop.stop_type] }}>
                                {STOP_ICONS[stop.stop_type] || stop.icon || '📌'}
                            </div>
                            {index < stops.length - 1 && <div className="stop-line" />}
                        </div>

                        {/* Stop content */}
                        <div className="stop-content">
                            <div className="stop-header">
                                <span className="stop-time">{formatTime(stop.scheduled_time)}</span>
                                <span
                                    className="stop-type-badge"
                                    style={{ background: STOP_COLORS[stop.stop_type] }}
                                >
                                    {stop.stop_type}
                                </span>
                            </div>

                            <h4 className="stop-title">{stop.title}</h4>

                            {stop.description && (
                                <p className="stop-description">{stop.description}</p>
                            )}

                            {(stop.address || stop.place_name) && (
                                <div className="stop-location">
                                    <span className="location-icon">📍</span>
                                    <span className="location-text">{stop.place_name || stop.address}</span>
                                    <a
                                        href={getGoogleMapsUrl(stop.address, stop.place_name)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="directions-link"
                                    >
                                        Get Directions →
                                    </a>
                                </div>
                            )}

                            {stop.duration_minutes && (
                                <div className="stop-duration">
                                    ⏱️ {stop.duration_minutes} minutes
                                </div>
                            )}

                            {stop.notes && (
                                <div className="stop-notes">
                                    💡 {stop.notes}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {showMap && stops.length > 0 && (
                <div className="itinerary-map-placeholder">
                    <div className="map-overlay">
                        <span>🗺️</span>
                        <p>Interactive map coming soon</p>
                        <a
                            href={getGoogleMapsUrl(stops[0].address, stops[0].place_name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary"
                        >
                            Open in Google Maps
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}

// Demo itinerary for preview
function getDemoItinerary(): ItineraryStop[] {
    return [
        {
            id: 'demo-1',
            stop_order: 1,
            stop_type: 'assembly',
            title: 'Meet at Rishikesh Bus Stand',
            description: 'Gather at the main bus stand. Look for the RaftUp banner!',
            place_name: 'Rishikesh ISBT Bus Stand',
            address: 'ISBT Bus Stand, Rishikesh, Uttarakhand',
            scheduled_time: '07:00',
            notes: 'Be on time! The bus leaves sharp.',
        },
        {
            id: 'demo-2',
            stop_order: 2,
            stop_type: 'travel',
            title: 'Drive to Shivpuri',
            description: 'Scenic 1-hour drive along the Ganges to the put-in point.',
            duration_minutes: 60,
            scheduled_time: '07:30',
        },
        {
            id: 'demo-3',
            stop_order: 3,
            stop_type: 'activity',
            title: 'Rafting: Shivpuri to Rishikesh',
            description: '16 km of thrilling Class III-IV rapids including Roller Coaster, Golf Course, and Club House.',
            place_name: 'Shivpuri Rapids',
            scheduled_time: '08:30',
            duration_minutes: 180,
            notes: 'Life jackets and helmets provided. Listen to your guide!',
        },
        {
            id: 'demo-4',
            stop_order: 4,
            stop_type: 'meal',
            title: 'Lunch at Ganga View Cafe',
            description: 'Enjoy a delicious meal with stunning views of the river.',
            place_name: 'Ganga View Cafe, Laxman Jhula',
            address: 'Laxman Jhula Road, Rishikesh',
            scheduled_time: '12:00',
            duration_minutes: 60,
            notes: 'Vegetarian and non-vegetarian options available.',
        },
        {
            id: 'demo-5',
            stop_order: 5,
            stop_type: 'accommodation',
            title: 'Check-in at Camp Riverside',
            description: 'Relax in riverside tents with modern amenities.',
            place_name: 'Camp Riverside, Shivpuri',
            scheduled_time: '14:00',
            notes: 'Bonfire and music at 7 PM!',
        },
        {
            id: 'demo-6',
            stop_order: 6,
            stop_type: 'end',
            title: 'Trip Ends',
            description: 'Check-out and departure. Safe travels!',
            scheduled_time: '10:00',
        },
    ];
}

// Styles for the itinerary component
export const itineraryStyles = `
.event-itinerary {
  background: white;
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  margin: var(--space-8) 0;
  box-shadow: var(--shadow-md);
}

.itinerary-title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  margin-bottom: var(--space-6);
  color: var(--gray-900);
}

.itinerary-timeline {
  position: relative;
}

.itinerary-stop {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.stop-connector {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 48px;
  flex-shrink: 0;
}

.stop-dot {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  box-shadow: var(--shadow-md);
  z-index: 1;
}

.stop-line {
  width: 2px;
  flex-grow: 1;
  background: var(--gray-200);
  margin: var(--space-2) 0;
}

.stop-content {
  flex: 1;
  background: var(--gray-50);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  border-left: 3px solid var(--stop-color, var(--gray-300));
}

.stop-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
}

.stop-time {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--gray-600);
}

.stop-type-badge {
  font-size: var(--font-size-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  color: white;
  text-transform: uppercase;
  font-weight: 600;
}

.stop-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--gray-900);
  margin-bottom: var(--space-2);
}

.stop-description {
  font-size: var(--font-size-sm);
  color: var(--gray-600);
  margin-bottom: var(--space-3);
}

.stop-location {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
  color: var(--gray-600);
  margin-bottom: var(--space-2);
  flex-wrap: wrap;
}

.location-icon {
  font-size: 14px;
}

.location-text {
  flex: 1;
}

.directions-link {
  color: var(--primary-600);
  font-weight: 500;
  text-decoration: none;
}

.directions-link:hover {
  text-decoration: underline;
}

.stop-duration,
.stop-notes {
  font-size: var(--font-size-sm);
  color: var(--gray-500);
  margin-top: var(--space-2);
}

.stop-notes {
  background: var(--warning-500);
  color: white;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--font-size-xs);
}

.itinerary-map-placeholder {
  height: 200px;
  background: linear-gradient(135deg, var(--gray-100) 0%, var(--gray-200) 100%);
  border-radius: var(--radius-lg);
  margin-top: var(--space-6);
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-overlay {
  text-align: center;
  color: var(--gray-500);
}

.map-overlay span {
  font-size: 3rem;
  display: block;
  margin-bottom: var(--space-2);
}

.map-overlay p {
  margin-bottom: var(--space-4);
}

.itinerary-loading {
  text-align: center;
  padding: var(--space-8);
  color: var(--gray-500);
}

@media (max-width: 640px) {
  .stop-connector {
    width: 36px;
  }
  
  .stop-dot {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }
}
`;

export default EventItinerary;
