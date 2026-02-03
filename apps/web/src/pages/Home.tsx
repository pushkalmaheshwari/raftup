import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { db } from '../lib/supabase';

interface Event {
    id: string;
    title: string;
    description: string;
    river_name: string;
    location: string;
    start_date: string;
    price_per_person: number;
    difficulty_level: string;
    max_participants: number;
    organizer?: {
        display_name: string;
        avatar_url: string;
    };
}

function Home() {
    const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchEvents() {
            const { data } = await db.events.list('published');
            if (data) {
                setFeaturedEvents(data.slice(0, 3));
            }
            setLoading(false);
        }
        fetchEvents();
    }, []);

    return (
        <main>
            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-content">
                    <div className="hero-badge">
                        🏆 #1 River Rafting Platform in India
                    </div>
                    <h1 className="hero-title">
                        Adventure Awaits<br />on the Rapids
                    </h1>
                    <p className="hero-subtitle">
                        Discover thrilling rafting experiences, book with trusted organizers,
                        and create unforgettable memories on India's most exciting rivers.
                    </p>
                    <div className="hero-buttons">
                        <Link to="/events" className="btn btn-primary btn-lg">
                            🚣 Explore Events
                        </Link>
                        <Link to="/login" className="btn btn-secondary btn-lg">
                            Become an Organizer
                        </Link>
                    </div>
                    <div className="hero-stats">
                        <div className="stat-item">
                            <div className="stat-value">500+</div>
                            <div className="stat-label">Events Completed</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">15K+</div>
                            <div className="stat-label">Happy Rafters</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">25+</div>
                            <div className="stat-label">Rivers Covered</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Events Section */}
            <section className="section" style={{ paddingTop: '6rem' }}>
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Featured Adventures</h2>
                        <p className="section-subtitle">
                            Hand-picked rafting experiences from top-rated organizers
                        </p>
                    </div>

                    {loading ? (
                        <div className="loading">
                            <div className="spinner"></div>
                        </div>
                    ) : (
                        <div className="grid grid-3">
                            {featuredEvents.length > 0 ? (
                                featuredEvents.map((event) => (
                                    <EventCard key={event.id} event={event} />
                                ))
                            ) : (
                                // Show placeholder cards if no data
                                <>
                                    <PlaceholderCard
                                        title="Weekend Rafting at Rishikesh"
                                        river="Ganga"
                                        location="Rishikesh, Uttarakhand"
                                        price={2500}
                                        difficulty="III-IV"
                                    />
                                    <PlaceholderCard
                                        title="Teesta River Expedition"
                                        river="Teesta"
                                        location="Sikkim"
                                        price={3500}
                                        difficulty="IV"
                                    />
                                    <PlaceholderCard
                                        title="Beas Valley Adventure"
                                        river="Beas"
                                        location="Manali, HP"
                                        price={2000}
                                        difficulty="II-III"
                                    />
                                </>
                            )}
                        </div>
                    )}

                    <div style={{ textAlign: 'center', marginTop: 'var(--space-12)' }}>
                        <Link to="/events" className="btn btn-primary btn-lg">
                            View All Events →
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="section" style={{ background: 'var(--gray-100)' }}>
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Why Choose RaftUp?</h2>
                        <p className="section-subtitle">
                            Everything you need for a safe and thrilling rafting experience
                        </p>
                    </div>

                    <div className="grid grid-3">
                        <FeatureCard
                            icon="🛡️"
                            title="Safety First"
                            description="Real-time river conditions, verified organizers, and emergency support systems"
                        />
                        <FeatureCard
                            icon="💰"
                            title="Easy Payments"
                            description="UPI, cards, or split with friends using our Raft Pool feature"
                        />
                        <FeatureCard
                            icon="🏆"
                            title="Earn Badges"
                            description="Track your river miles, unlock achievements, and showcase your journey"
                        />
                    </div>
                </div>
            </section>
        </main>
    );
}

function EventCard({ event }: { event: Event }) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(price);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
        });
    };

    return (
        <article className="card">
            <div className="card-image">
                <div className="card-badge">Class {event.difficulty_level}</div>
                {/* Gradient placeholder for image */}
            </div>
            <div className="card-content">
                <h3 className="card-title">{event.title}</h3>
                <div className="card-meta">
                    <span className="card-meta-item">🏔️ {event.river_name}</span>
                    <span className="card-meta-item">📍 {event.location}</span>
                </div>
                <p className="card-description">
                    {event.description?.slice(0, 100)}...
                </p>
                <div className="card-footer">
                    <div className="card-price">
                        {formatPrice(event.price_per_person)}
                        <span> / person</span>
                    </div>
                    <span style={{ color: 'var(--gray-500)', fontSize: 'var(--font-size-sm)' }}>
                        📅 {formatDate(event.start_date)}
                    </span>
                </div>
            </div>
        </article>
    );
}

function PlaceholderCard({
    title,
    river,
    location,
    price,
    difficulty
}: {
    title: string;
    river: string;
    location: string;
    price: number;
    difficulty: string;
}) {
    return (
        <article className="card">
            <div className="card-image">
                <div className="card-badge">Class {difficulty}</div>
            </div>
            <div className="card-content">
                <h3 className="card-title">{title}</h3>
                <div className="card-meta">
                    <span className="card-meta-item">🏔️ {river}</span>
                    <span className="card-meta-item">📍 {location}</span>
                </div>
                <p className="card-description">
                    Experience the thrill of white water rafting with certified guides and premium equipment.
                </p>
                <div className="card-footer">
                    <div className="card-price">
                        ₹{price.toLocaleString('en-IN')}
                        <span> / person</span>
                    </div>
                    <span style={{ color: 'var(--gray-500)', fontSize: 'var(--font-size-sm)' }}>
                        🔥 Popular
                    </span>
                </div>
            </div>
        </article>
    );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
    return (
        <div className="card" style={{ textAlign: 'center' }}>
            <div className="card-content">
                <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>{icon}</div>
                <h3 className="card-title" style={{ marginBottom: 'var(--space-3)' }}>{title}</h3>
                <p className="card-description" style={{ marginBottom: 0 }}>{description}</p>
            </div>
        </div>
    );
}

export default Home;
