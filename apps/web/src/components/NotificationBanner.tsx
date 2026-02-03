import { useState, useEffect } from 'react';
import { notificationService, createEventReminderPayload } from '../lib/notifications';

interface NotificationBannerProps {
    onClose?: () => void;
}

export function NotificationBanner({ onClose }: NotificationBannerProps) {
    const [permission, setPermission] = useState<NotificationPermission>('default');
    const [isVisible, setIsVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Initialize service worker
        notificationService.init().then(() => {
            const status = notificationService.getPermissionStatus();
            setPermission(status);

            // Show banner if permission not yet granted
            if (status === 'default') {
                // Delay showing to not be intrusive
                const timer = setTimeout(() => setIsVisible(true), 3000);
                return () => clearTimeout(timer);
            }
        });
    }, []);

    const handleEnableNotifications = async () => {
        setIsLoading(true);
        const result = await notificationService.requestPermission();
        setPermission(result);
        setIsLoading(false);

        if (result === 'granted') {
            // Show a test notification
            await notificationService.showLocalNotification({
                title: '🎉 Notifications Enabled!',
                body: 'You\'ll now receive updates about your rafting adventures.',
                url: '/',
            });
            handleClose();
        }
    };

    const handleClose = () => {
        setIsVisible(false);
        onClose?.();
        // Remember dismissal
        localStorage.setItem('notificationBannerDismissed', 'true');
    };

    // Don't show if already granted, denied, or dismissed
    if (!isVisible || permission !== 'default') {
        return null;
    }

    // Check if previously dismissed
    if (localStorage.getItem('notificationBannerDismissed') === 'true') {
        return null;
    }

    return (
        <div className="notification-banner">
            <div className="notification-banner-content">
                <div className="notification-banner-icon">🔔</div>
                <div className="notification-banner-text">
                    <strong>Stay Updated!</strong>
                    <p>Get notified about event reminders, booking confirmations, and weather alerts.</p>
                </div>
                <div className="notification-banner-actions">
                    <button
                        className="btn btn-primary"
                        onClick={handleEnableNotifications}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Enabling...' : 'Enable Notifications'}
                    </button>
                    <button
                        className="btn btn-secondary"
                        onClick={handleClose}
                        style={{ marginLeft: 'var(--space-2)' }}
                    >
                        Not Now
                    </button>
                </div>
            </div>
            <button className="notification-banner-close" onClick={handleClose}>×</button>
        </div>
    );
}

// Settings toggle for notifications
export function NotificationToggle() {
    const [isSupported, setIsSupported] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission>('default');
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const supported = notificationService.isSupported();
        setIsSupported(supported);

        if (supported) {
            notificationService.init().then(() => {
                setPermission(notificationService.getPermissionStatus());
                setIsSubscribed(notificationService.isSubscribed());
            });
        }
    }, []);

    const handleToggle = async () => {
        setIsLoading(true);

        if (isSubscribed) {
            const success = await notificationService.unsubscribe();
            setIsSubscribed(!success);
        } else {
            if (permission !== 'granted') {
                const result = await notificationService.requestPermission();
                setPermission(result);
                if (result === 'granted') {
                    setIsSubscribed(true);
                }
            } else {
                const subscription = await notificationService.subscribe();
                setIsSubscribed(subscription !== null);
            }
        }

        setIsLoading(false);
    };

    if (!isSupported) {
        return (
            <div className="notification-toggle">
                <span>Push Notifications</span>
                <span style={{ color: 'var(--gray-500)', fontSize: 'var(--font-size-sm)' }}>
                    Not supported on this device
                </span>
            </div>
        );
    }

    if (permission === 'denied') {
        return (
            <div className="notification-toggle">
                <span>Push Notifications</span>
                <span style={{ color: 'var(--error-500)', fontSize: 'var(--font-size-sm)' }}>
                    Blocked in browser settings
                </span>
            </div>
        );
    }

    return (
        <div className="notification-toggle">
            <div>
                <span style={{ fontWeight: 500 }}>Push Notifications</span>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--gray-500)', margin: 0 }}>
                    Event reminders & booking updates
                </p>
            </div>
            <button
                className={`toggle-button ${isSubscribed ? 'active' : ''}`}
                onClick={handleToggle}
                disabled={isLoading}
                aria-label={isSubscribed ? 'Disable notifications' : 'Enable notifications'}
            >
                <span className="toggle-slider" />
            </button>
        </div>
    );
}

// Quick test button for development
export function TestNotificationButton() {
    const [isLoading, setIsLoading] = useState(false);

    const handleTest = async () => {
        setIsLoading(true);

        // Ensure initialized
        await notificationService.init();

        // Request permission if needed
        if (notificationService.getPermissionStatus() !== 'granted') {
            await notificationService.requestPermission();
        }

        // Show test notification
        await notificationService.showLocalNotification(
            createEventReminderPayload(
                'Ganga Rapids Adventure',
                'Tomorrow at 7:00 AM',
                'test-123'
            )
        );

        setIsLoading(false);
    };

    return (
        <button
            className="btn btn-secondary"
            onClick={handleTest}
            disabled={isLoading}
        >
            {isLoading ? 'Sending...' : '🔔 Test Notification'}
        </button>
    );
}
