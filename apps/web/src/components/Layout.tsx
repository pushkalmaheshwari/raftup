import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { auth } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [isDemo, setIsDemo] = useState(false);

    useEffect(() => {
        // Check for demo mode (set by demo login)
        const demoMode = sessionStorage.getItem('raftup_demo_user');
        if (demoMode) {
            setIsDemo(true);
            setUser({ email: demoMode } as User);
        }

        // Check real auth state
        auth.getSession().then(({ session }) => {
            if (session?.user) {
                setUser(session.user);
            }
        });

        // Listen for auth changes
        const { data: { subscription } } = auth.onAuthStateChange((_event, session) => {
            setUser((session as { user?: User } | null)?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleLogout = async () => {
        sessionStorage.removeItem('raftup_demo_user');
        setIsDemo(false);
        await auth.signOut();
        setUser(null);
        navigate('/');
    };

    // Don't show navbar on login page
    const isAuthPage = location.pathname === '/login';

    return (
        <>
            {!isAuthPage && (
                <nav className="navbar">
                    <div className="container navbar-content">
                        <Link to="/" className="navbar-logo">
                            🌊 <span>RaftUp</span>
                        </Link>
                        <div className="navbar-nav">
                            <Link to="/" className="navbar-link">Home</Link>
                            <Link to="/events" className="navbar-link">Events</Link>
                            {user ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                                    <span style={{
                                        fontSize: 'var(--font-size-sm)',
                                        color: 'var(--gray-600)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-2)'
                                    }}>
                                        {isDemo && <span style={{
                                            background: 'var(--warning-500)',
                                            color: 'white',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: 'var(--font-size-xs)'
                                        }}>DEMO</span>}
                                        👤 {user.email?.split('@')[0] || 'User'}
                                    </span>
                                    <button
                                        onClick={handleLogout}
                                        className="btn btn-secondary"
                                        style={{ padding: 'var(--space-2) var(--space-4)' }}
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <Link to="/login" className="btn btn-primary">Sign In</Link>
                            )}
                        </div>
                    </div>
                </nav>
            )}
            <Outlet />
            {!isAuthPage && <Footer />}
        </>
    );
}

function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-brand">
                        <div className="footer-logo">🌊 RaftUp</div>
                        <p className="footer-description">
                            Your ultimate platform for river rafting adventures.
                            Discover events, connect with fellow rafters, and embark on unforgettable journeys.
                        </p>
                    </div>
                    <div className="footer-column">
                        <h4>Explore</h4>
                        <ul className="footer-links">
                            <li><Link to="/events">All Events</Link></li>
                            <li><a href="#">Rivers</a></li>
                            <li><a href="#">Organizers</a></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Company</h4>
                        <ul className="footer-links">
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Safety</a></li>
                            <li><a href="#">Support</a></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Legal</h4>
                        <ul className="footer-links">
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms of Service</a></li>
                            <li><a href="#">Refund Policy</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>© 2026 RaftUp. All rights reserved. Made with ❤️ for adventure seekers.</p>
                </div>
            </div>
        </footer>
    );
}

export default Layout;
