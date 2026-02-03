import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/supabase';
import EventItinerary from '../components/EventItinerary';
import { WaiverModal, WaiverStatus } from '../components/WaiverModal';

interface Event {
    id: string;
    title: string;
    description: string;
    river_name: string;
    river_section?: string;
    location?: string;
    state?: string;
    start_date: string;
    end_date: string;
    estimated_duration_hours?: number;
    price_per_person?: number;
    base_price: number;
    difficulty_level: string;
    max_participants: number;
    current_participants: number;
    min_age?: number;
    swimming_required?: boolean;
    equipment_provided?: string[];
    meals_included?: string[];
    what_to_bring?: string[];
    meeting_address?: string;
    cover_image_url?: string;
    status: string;
    organizer?: {
        display_name: string;
        avatar_url: string;
        organization_name?: string;
        is_verified_organizer?: boolean;
    };
}

function EventDetail() {
    const { id } = useParams<{ id: string }>();
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [showWaiverModal, setShowWaiverModal] = useState(false);
    const [waiverSigned, setWaiverSigned] = useState(false);
    const [waiverSignedAt, setWaiverSignedAt] = useState<string | undefined>();

    useEffect(() => {
        async function fetchEvent() {
            if (!id) return;

            const { data, error } = await db.events.get(id);

            if (error) {
                console.error('Error fetching event:', error);
            } else {
                setEvent(data);
            }
            setLoading(false);
        }

        fetchEvent();
    }, [id]);

    const handleWaiverSigned = (signatureData: string) => {
        console.log('Waiver signed:', signatureData.substring(0, 50) + '...');
        setWaiverSigned(true);
        setWaiverSignedAt(new Date().toISOString());
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(price);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const getDifficultyInfo = (level: string) => {
        const difficulties: Record<string, { label: string; color: string; description: string }> = {
            'I': { label: 'Class I - Easy', color: '#10b981', description: 'Calm water, small waves' },
            'II': { label: 'Class II - Novice', color: '#22c55e', description: 'Some rapids, no obstacles' },
            'III': { label: 'Class III - Intermediate', color: '#f59e0b', description: 'Irregular waves, narrow passages' },
            'IV': { label: 'Class IV - Advanced', color: '#f97316', description: 'Long rapids, powerful waves' },
            'V': { label: 'Class V - Expert', color: '#ef4444', description: 'Extremely difficult, violent rapids' },
            'V+': { label: 'Class V+ - Extreme', color: '#dc2626', description: 'Near limit of navigability' },
        };
        return difficulties[level] || difficulties['II'];
    };

    if (loading) {
        return (
            <main style={{ paddingTop: '100px' }}>
                <div className="container">
                    <div className="loading" style={{ minHeight: '400px' }}>
                        <div className="spinner"></div>
                    </div>
                </div>
            </main>
        );
    }

    if (!event) {
        return (
            <main style={{ paddingTop: '100px' }}>
                <div className="container" style={{ textAlign: 'center', padding: 'var(--space-16)' }}>
                    <h2>Event Not Found</h2>
                    <p style={{ marginBottom: 'var(--space-6)' }}>The event you're looking for doesn't exist.</p>
                    <Link to="/events" className="btn btn-primary">Browse Events</Link>
                </div>
            </main>
        );
    }

    const difficulty = getDifficultyInfo(event.difficulty_level);
    const price = event.price_per_person || event.base_price || 0;
    const spotsLeft = event.max_participants - event.current_participants;

    return (
        <main style={{ paddingTop: '100px' }}>
            {/* Waiver Modal */}
            <WaiverModal
                isOpen={showWaiverModal}
                onClose={() => setShowWaiverModal(false)}
                onSigned={handleWaiverSigned}
                eventId={id || ''}
                eventTitle={event.title}
                organizerName={event.organizer?.organization_name || event.organizer?.display_name}
            />

            {/* Hero Section */}
            <section
                className="event-hero"
                style={{
                    background: event.cover_image_url
                        ? `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url(${event.cover_image_url}) center/cover`
                        : 'var(--gradient-hero)',
                    padding: 'var(--space-16) 0',
                    color: 'white',
                }}
            >
                <div className="container">
                    <div style={{ maxWidth: '800px' }}>
                        <Link to="/events" style={{ color: 'white', opacity: 0.8, marginBottom: 'var(--space-4)', display: 'inline-block' }}>
                            ← Back to Events
                        </Link>

                        <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
                            <span
                                style={{
                                    background: difficulty.color,
                                    padding: '4px 12px',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: 'var(--font-size-sm)',
                                    fontWeight: 600
                                }}
                            >
                                {difficulty.label}
                            </span>
                            <span style={{
                                background: 'rgba(255,255,255,0.2)',
                                padding: '4px 12px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: 'var(--font-size-sm)'
                            }}>
                                🏔️ {event.river_name}
                            </span>
                        </div>

                        <h1 style={{ fontSize: 'var(--font-size-4xl)', marginBottom: 'var(--space-4)' }}>
                            {event.title}
                        </h1>

                        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap', opacity: 0.9 }}>
                            <span>📅 {formatDate(event.start_date)}</span>
                            {event.estimated_duration_hours && (
                                <span>⏱️ {event.estimated_duration_hours} hours</span>
                            )}
                            <span>👥 {spotsLeft} spots left</span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="container" style={{ padding: 'var(--space-8) var(--space-4)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-8)', alignItems: 'start' }}>

                    {/* Left Column - Details */}
                    <div>
                        {/* Description */}
                        <section style={{ marginBottom: 'var(--space-8)' }}>
                            <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)' }}>About This Adventure</h2>
                            <p style={{ color: 'var(--gray-600)', lineHeight: 1.8 }}>
                                {event.description || 'Experience the thrill of white water rafting on one of India\'s most exciting rivers. This adventure is perfect for adrenaline seekers looking for an unforgettable experience.'}
                            </p>
                        </section>

                        {/* Itinerary */}
                        {id && <EventItinerary eventId={id} />}

                        {/* What's Included */}
                        <section style={{ marginBottom: 'var(--space-8)' }}>
                            <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)' }}>What's Included</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                                <div className="card" style={{ padding: 'var(--space-4)' }}>
                                    <h4 style={{ marginBottom: 'var(--space-2)' }}>🎒 Equipment</h4>
                                    <ul style={{ color: 'var(--gray-600)', paddingLeft: 'var(--space-4)' }}>
                                        {(event.equipment_provided || ['Life jacket', 'Helmet', 'Paddle', 'Raft']).map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="card" style={{ padding: 'var(--space-4)' }}>
                                    <h4 style={{ marginBottom: 'var(--space-2)' }}>🍽️ Meals</h4>
                                    <ul style={{ color: 'var(--gray-600)', paddingLeft: 'var(--space-4)' }}>
                                        {(event.meals_included || ['Lunch', 'Snacks', 'Water']).map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </section>

                        {/* What to Bring */}
                        <section style={{ marginBottom: 'var(--space-8)' }}>
                            <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)' }}>What to Bring</h2>
                            <div className="card" style={{ padding: 'var(--space-4)' }}>
                                <ul style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, 1fr)',
                                    gap: 'var(--space-2)',
                                    color: 'var(--gray-600)',
                                    paddingLeft: 'var(--space-4)'
                                }}>
                                    {(event.what_to_bring || ['Change of clothes', 'Towel', 'Sunscreen', 'Water bottle', 'ID proof', 'Waterproof bag']).map((item, i) => (
                                        <li key={i}>✓ {item}</li>
                                    ))}
                                </ul>
                            </div>
                        </section>

                        {/* Difficulty Info */}
                        <section>
                            <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)' }}>Difficulty Level</h2>
                            <div className="card" style={{ padding: 'var(--space-4)', borderLeft: `4px solid ${difficulty.color}` }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                                    <span style={{
                                        background: difficulty.color,
                                        color: 'white',
                                        padding: '4px 12px',
                                        borderRadius: 'var(--radius-full)',
                                        fontWeight: 600
                                    }}>
                                        {difficulty.label}
                                    </span>
                                </div>
                                <p style={{ color: 'var(--gray-600)' }}>{difficulty.description}</p>
                                <div style={{ marginTop: 'var(--space-3)', display: 'flex', gap: 'var(--space-4)', fontSize: 'var(--font-size-sm)', color: 'var(--gray-500)' }}>
                                    {event.min_age && <span>👤 Min age: {event.min_age} years</span>}
                                    {event.swimming_required && <span>🏊 Swimming required</span>}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Right Column - Booking Card */}
                    <aside style={{ position: 'sticky', top: '100px' }}>
                        <div className="card" style={{ padding: 'var(--space-6)' }}>
                            {/* Price */}
                            <div style={{ marginBottom: 'var(--space-4)', textAlign: 'center' }}>
                                <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, color: 'var(--primary-600)' }}>
                                    {formatPrice(price)}
                                </div>
                                <div style={{ color: 'var(--gray-500)' }}>per person</div>
                            </div>

                            {/* Organizer */}
                            {event.organizer && (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-3)',
                                    padding: 'var(--space-3)',
                                    background: 'var(--gray-50)',
                                    borderRadius: 'var(--radius-lg)',
                                    marginBottom: 'var(--space-4)'
                                }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: 'var(--radius-full)',
                                        background: 'var(--gradient-hero)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: 600
                                    }}>
                                        {event.organizer.display_name?.[0] || '?'}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{event.organizer.display_name}</div>
                                        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--gray-500)' }}>
                                            {event.organizer.is_verified_organizer ? '✓ Verified Organizer' : 'Organizer'}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Quick Info */}
                            <div style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-sm)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2) 0', borderBottom: '1px solid var(--gray-100)' }}>
                                    <span style={{ color: 'var(--gray-500)' }}>Date</span>
                                    <span style={{ fontWeight: 500 }}>{formatDate(event.start_date)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2) 0', borderBottom: '1px solid var(--gray-100)' }}>
                                    <span style={{ color: 'var(--gray-500)' }}>Spots Left</span>
                                    <span style={{ fontWeight: 500, color: spotsLeft < 5 ? 'var(--error-500)' : 'inherit' }}>
                                        {spotsLeft} of {event.max_participants}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2) 0' }}>
                                    <span style={{ color: 'var(--gray-500)' }}>Difficulty</span>
                                    <span style={{ fontWeight: 500 }}>{event.difficulty_level}</span>
                                </div>
                            </div>

                            {/* Waiver Status */}
                            <div style={{ marginBottom: 'var(--space-3)' }}>
                                <WaiverStatus
                                    isSigned={waiverSigned}
                                    signedAt={waiverSignedAt}
                                    onClick={() => setShowWaiverModal(true)}
                                />
                            </div>

                            {/* Book Button */}
                            <button
                                className="btn btn-primary btn-lg"
                                style={{ width: '100%', marginBottom: 'var(--space-3)' }}
                                disabled={!waiverSigned}
                            >
                                {waiverSigned ? 'Book Now' : 'Sign Waiver First'}
                            </button>

                            {/* Meeting Point */}
                            {event.meeting_address && (
                                <div style={{
                                    fontSize: 'var(--font-size-sm)',
                                    color: 'var(--gray-500)',
                                    textAlign: 'center',
                                    padding: 'var(--space-3)',
                                    background: 'var(--gray-50)',
                                    borderRadius: 'var(--radius-md)'
                                }}>
                                    📍 Meeting: {event.meeting_address}
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
}

export default EventDetail;

