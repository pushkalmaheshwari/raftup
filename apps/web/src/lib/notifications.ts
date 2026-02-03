import { supabase } from './supabase';

// VAPID public key (generate new ones for production)
// To generate: npx web-push generate-vapid-keys
const VAPID_PUBLIC_KEY = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';

export interface NotificationPayload {
    title: string;
    body: string;
    icon?: string;
    url?: string;
    tag?: string;
    requireInteraction?: boolean;
    actions?: Array<{ action: string; title: string }>;
}

class NotificationService {
    private registration: ServiceWorkerRegistration | null = null;
    private subscription: PushSubscription | null = null;

    // Check if push notifications are supported
    isSupported(): boolean {
        return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    }

    // Get current permission status
    getPermissionStatus(): NotificationPermission {
        if (!this.isSupported()) return 'denied';
        return Notification.permission;
    }

    // Initialize the service worker
    async init(): Promise<boolean> {
        if (!this.isSupported()) {
            console.warn('Push notifications not supported');
            return false;
        }

        try {
            this.registration = await navigator.serviceWorker.register('/sw.js');
            console.log('Service worker registered:', this.registration);

            // Check for existing subscription
            this.subscription = await this.registration.pushManager.getSubscription();

            return true;
        } catch (error) {
            console.error('Failed to register service worker:', error);
            return false;
        }
    }

    // Request notification permission
    async requestPermission(): Promise<NotificationPermission> {
        if (!this.isSupported()) return 'denied';

        const permission = await Notification.requestPermission();
        console.log('Notification permission:', permission);

        if (permission === 'granted' && this.registration) {
            await this.subscribe();
        }

        return permission;
    }

    // Subscribe to push notifications
    async subscribe(): Promise<PushSubscription | null> {
        if (!this.registration) {
            console.error('Service worker not registered');
            return null;
        }

        try {
            // Convert VAPID key to Uint8Array
            const applicationServerKey = this.urlBase64ToUint8Array(VAPID_PUBLIC_KEY);

            this.subscription = await this.registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
            });

            console.log('Push subscription:', this.subscription);

            // Save subscription to Supabase
            await this.saveSubscription(this.subscription);

            return this.subscription;
        } catch (error) {
            console.error('Failed to subscribe to push:', error);
            return null;
        }
    }

    // Unsubscribe from push notifications
    async unsubscribe(): Promise<boolean> {
        if (!this.subscription) return true;

        try {
            await this.subscription.unsubscribe();
            await this.removeSubscription();
            this.subscription = null;
            return true;
        } catch (error) {
            console.error('Failed to unsubscribe:', error);
            return false;
        }
    }

    // Save subscription to Supabase
    private async saveSubscription(subscription: PushSubscription): Promise<void> {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            console.warn('No user logged in, subscription not saved to server');
            // Store locally for later sync
            localStorage.setItem('pendingPushSubscription', JSON.stringify(subscription.toJSON()));
            return;
        }

        const { error } = await supabase
            .from('push_subscriptions')
            .upsert({
                user_id: user.id,
                endpoint: subscription.endpoint,
                p256dh: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey('p256dh')!))),
                auth: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey('auth')!))),
                user_agent: navigator.userAgent,
                created_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,endpoint',
            });

        if (error) {
            console.error('Failed to save subscription:', error);
        }
    }

    // Remove subscription from Supabase
    private async removeSubscription(): Promise<void> {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user || !this.subscription) return;

        await supabase
            .from('push_subscriptions')
            .delete()
            .eq('user_id', user.id)
            .eq('endpoint', this.subscription.endpoint);
    }

    // Show a local notification (for testing or when app is in foreground)
    async showLocalNotification(payload: NotificationPayload): Promise<void> {
        if (Notification.permission !== 'granted') {
            console.warn('Notification permission not granted');
            return;
        }

        if (!this.registration) {
            // Fallback to basic Notification API
            new Notification(payload.title, {
                body: payload.body,
                icon: payload.icon || '/favicon.svg',
                tag: payload.tag,
            });
            return;
        }

        await this.registration.showNotification(payload.title, {
            body: payload.body,
            icon: payload.icon || '/favicon.svg',
            badge: '/badge.png',
            tag: payload.tag || 'raftup-notification',
            data: { url: payload.url || '/' },
            requireInteraction: payload.requireInteraction || false,
        });
    }

    // Convert base64 to Uint8Array (for VAPID key)
    private urlBase64ToUint8Array(base64String: string): Uint8Array {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    // Helper: Check if user is subscribed
    isSubscribed(): boolean {
        return this.subscription !== null;
    }

    // Helper: Get subscription info
    getSubscription(): PushSubscription | null {
        return this.subscription;
    }
}

// Export singleton instance
export const notificationService = new NotificationService();

// Notification types for the app
export const NotificationTypes = {
    EVENT_REMINDER: 'event_reminder',
    BOOKING_CONFIRMED: 'booking_confirmed',
    PAYMENT_RECEIVED: 'payment_received',
    EVENT_CANCELLED: 'event_cancelled',
    NEW_MESSAGE: 'new_message',
    WEATHER_ALERT: 'weather_alert',
} as const;

// Helper to create notification payloads
export function createEventReminderPayload(eventTitle: string, eventDate: string, eventId: string): NotificationPayload {
    return {
        title: '🚣 Event Tomorrow!',
        body: `${eventTitle} starts tomorrow at ${eventDate}. Don't forget to pack your gear!`,
        icon: '/favicon.svg',
        url: `/events/${eventId}`,
        tag: `event-reminder-${eventId}`,
        requireInteraction: true,
    };
}

export function createBookingConfirmPayload(eventTitle: string, eventId: string): NotificationPayload {
    return {
        title: '✅ Booking Confirmed!',
        body: `Your spot for "${eventTitle}" is confirmed. See you on the river!`,
        icon: '/favicon.svg',
        url: `/events/${eventId}`,
        tag: `booking-${eventId}`,
    };
}

export function createWeatherAlertPayload(message: string, eventId: string): NotificationPayload {
    return {
        title: '⚠️ Weather Alert',
        body: message,
        icon: '/favicon.svg',
        url: `/events/${eventId}`,
        tag: `weather-alert-${eventId}`,
        requireInteraction: true,
    };
}
