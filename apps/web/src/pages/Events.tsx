import { useEffect, useState } from 'react';
import { db } from '../lib/supabase';

interface Event {
    id: string;
    title: string;
    description: string;
    river_name: string;
    location: string;
    start_date: string;
    end_date: string;
    price_per_person: number;
    difficulty_level: string;
    max_participants: number;
    status: string;
    organizer?: {
        display_name: string;
        avatar_url: string;
    };
}

function Events() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    useEffect(() => {
        async function fetchEvents() {
            setLoading(true);
            const { data, error } = await db.events.list(
                filter === 'all' ? undefined : filter
            );

            if (error) {
                console.error('Error fetching events:', error);
            } else {
                setEvents(data || []);
            }
            setLoading(false);
        }
        fetchEvents();
    }, [filter]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(price);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <main style={{ paddingTop: '100px' }}>
            <div className="container">
                {/* Header */}
                <div className="section-header">
                    <h1 className="section-title">Rafting Events</h1>
                    <p className="section-subtitle">
                        Discover and book your next adventure from trusted organizers
                    </p>
                </div>

                {/* Filters */}
                <div style={{
                    display: 'flex',
                    gap: 'var(--space-3)',
                    justifyContent: 'center',
                    marginBottom: 'var(--space-10)',
                    flexWrap: 'wrap'
                }}>
                    <FilterButton
                        active={filter === 'all'}
                        onClick={() => setFilter('all')}
                    >
                        All Events
                    </FilterButton>
                    <FilterButton
                        active={filter === 'published'}
                        onClick={() => setFilter('published')}
                    >
                        Upcoming
                    </FilterButton>
                    <FilterButton
                        active={filter === 'completed'}
                        onClick={() => setFilter('completed')}
                    >
                        Completed
                    </FilterButton>
                </div>

                {/* Events Grid */}
                {loading ? (
                    <div className="loading" style={{ minHeight: '400px' }}>
                        <div className="spinner"></div>
                    </div>
                ) : events.length > 0 ? (
                    <div className="grid grid-3">
                        {events.map((event) => (
                            <EventCard key={event.id} event={event} formatPrice={formatPrice} formatDate={formatDate} />
                        ))}
                    </div>
                ) : (
                    <div style={{
                        textAlign: 'center',
                        padding: 'var(--space-16)',
                        color: 'var(--gray-500)'
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}>🚣</div>
                        <h3 style={{ marginBottom: 'var(--space-2)' }}>No events found</h3>
                        <p>Check back soon for new rafting adventures!</p>
                    </div>
                )}
            </div>
        </main>
    );
}

function FilterButton({
    active,
    onClick,
    children
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            className={active ? 'btn btn-primary' : 'btn btn-secondary'}
            style={{
                padding: 'var(--space-2) var(--space-5)',
                fontSize: 'var(--font-size-sm)'
            }}
        >
            {children}
        </button>
    );
}

function EventCard({
    event,
    formatPrice,
    formatDate
}: {
    event: Event;
    formatPrice: (price: number) => string;
    formatDate: (date: string) => string;
}) {
    const getDifficultyColor = (level: string) => {
        if (level.includes('V')) return 'var(--error-500)';
        if (level.includes('IV')) return 'var(--warning-500)';
        return 'var(--success-500)';
    };

    return (
        <article className="card" id={`event-${event.id}`}>
            <div className="card-image">
                <div className="card-badge" style={{
                    background: getDifficultyColor(event.difficulty_level),
                    color: 'white'
                }}>
                    Class {event.difficulty_level}
                </div>
            </div>
            <div className="card-content">
                <h3 className="card-title">{event.title}</h3>
                <div className="card-meta">
                    <span className="card-meta-item">🏔️ {event.river_name}</span>
                    <span className="card-meta-item">📍 {event.location}</span>
                </div>
                <p className="card-description">
                    {event.description?.slice(0, 120) || 'Experience the thrill of white water rafting with certified guides.'}...
                </p>

                {/* Event Details */}
                <div style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    marginBottom: 'var(--space-4)',
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--gray-600)'
                }}>
                    <span>📅 {formatDate(event.start_date)}</span>
                    <span>👥 Max {event.max_participants}</span>
                </div>

                {/* Organizer */}
                {event.organizer && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        marginBottom: 'var(--space-4)',
                        fontSize: 'var(--font-size-sm)'
                    }}>
                        <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--gradient-hero)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: 'var(--font-size-xs)'
                        }}>
                            {event.organizer.display_name?.[0] || '?'}
                        </div>
                        <span style={{ color: 'var(--gray-600)' }}>
                            by {event.organizer.display_name}
                        </span>
                    </div>
                )}

                <div className="card-footer">
                    <div className="card-price">
                        {formatPrice(event.price_per_person || 0)}
                        <span> / person</span>
                    </div>
                    <a href={`/events/${event.id}`} className="btn btn-primary" style={{ padding: 'var(--space-2) var(--space-4)' }}>
                        View Details
                    </a>
                </div>
            </div>
        </article>
    );
}

export default Events;
