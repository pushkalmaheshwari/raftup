import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform, Alert } from 'react-native';
import { supabase } from './supabase';

// Configure notification handler
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export interface NotificationPreferences {
    eventReminders: boolean;
    bookingConfirmations: boolean;
    weatherAlerts: boolean;
    newMessages: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
    eventReminders: true,
    bookingConfirmations: true,
    weatherAlerts: true,
    newMessages: true,
};

class NotificationService {
    private pushToken: string | null = null;
    private preferences: NotificationPreferences = DEFAULT_PREFERENCES;

    /**
     * Check if push notifications are supported
     */
    isSupported(): boolean {
        return Device.isDevice;
    }

    /**
     * Request notification permissions
     */
    async requestPermission(): Promise<boolean> {
        if (!this.isSupported()) {
            console.log('Push notifications require a physical device');
            return false;
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Notification permission denied');
            return false;
        }

        return true;
    }

    /**
     * Register for push notifications and get token
     */
    async registerForPushNotifications(): Promise<string | null> {
        const hasPermission = await this.requestPermission();
        if (!hasPermission) return null;

        try {
            // Get the project ID from expo constants
            const projectId = Constants.expoConfig?.extra?.eas?.projectId;

            const tokenData = await Notifications.getExpoPushTokenAsync({
                projectId,
            });

            this.pushToken = tokenData.data;
            console.log('Push token:', this.pushToken);

            // Configure for Android
            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('default', {
                    name: 'Default',
                    importance: Notifications.AndroidImportance.MAX,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#0077B6',
                });

                await Notifications.setNotificationChannelAsync('reminders', {
                    name: 'Event Reminders',
                    importance: Notifications.AndroidImportance.HIGH,
                    description: 'Reminders for upcoming events',
                });

                await Notifications.setNotificationChannelAsync('alerts', {
                    name: 'Safety Alerts',
                    importance: Notifications.AndroidImportance.MAX,
                    description: 'Weather and safety alerts',
                });
            }

            return this.pushToken;
        } catch (error) {
            console.error('Error getting push token:', error);
            return null;
        }
    }

    /**
     * Save push token to Supabase for server-side notifications
     */
    async savePushToken(userId: string): Promise<void> {
        if (!this.pushToken) {
            await this.registerForPushNotifications();
        }

        if (!this.pushToken) return;

        try {
            const { error } = await supabase
                .from('push_subscriptions')
                .upsert({
                    user_id: userId,
                    endpoint: this.pushToken,
                    p256dh: 'expo', // Expo uses its own push service
                    auth: 'expo',
                    user_agent: `RaftUp Mobile ${Platform.OS}`,
                }, {
                    onConflict: 'user_id,endpoint'
                });

            if (error) {
                console.error('Error saving push token:', error);
            }
        } catch (error) {
            console.error('Error saving push token:', error);
        }
    }

    /**
     * Schedule a local notification
     */
    async scheduleLocalNotification(
        title: string,
        body: string,
        data?: Record<string, unknown>,
        triggerSeconds?: number
    ): Promise<string | null> {
        try {
            const trigger = triggerSeconds
                ? { seconds: triggerSeconds, type: 'timeInterval' as const }
                : null;

            const id = await Notifications.scheduleNotificationAsync({
                content: {
                    title,
                    body,
                    data,
                    sound: true,
                },
                trigger,
            });

            return id;
        } catch (error) {
            console.error('Error scheduling notification:', error);
            return null;
        }
    }

    /**
     * Schedule event reminder notification
     */
    async scheduleEventReminder(
        eventId: string,
        eventTitle: string,
        eventDate: Date,
        hoursBeforeEvent: number = 24
    ): Promise<string | null> {
        const reminderDate = new Date(eventDate);
        reminderDate.setHours(reminderDate.getHours() - hoursBeforeEvent);

        const now = new Date();
        const secondsUntilReminder = Math.floor((reminderDate.getTime() - now.getTime()) / 1000);

        if (secondsUntilReminder <= 0) {
            console.log('Event reminder time has already passed');
            return null;
        }

        return this.scheduleLocalNotification(
            '🚣 Upcoming Adventure!',
            `Your trip "${eventTitle}" starts in ${hoursBeforeEvent} hours. Get ready!`,
            { type: 'event_reminder', eventId },
            secondsUntilReminder
        );
    }

    /**
     * Show immediate notification (for testing)
     */
    async showTestNotification(): Promise<void> {
        await this.scheduleLocalNotification(
            '🌊 Test Notification',
            'Push notifications are working! You\'ll receive reminders for your rafting adventures.',
            { type: 'test' }
        );
    }

    /**
     * Cancel a scheduled notification
     */
    async cancelNotification(notificationId: string): Promise<void> {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
    }

    /**
     * Cancel all scheduled notifications
     */
    async cancelAllNotifications(): Promise<void> {
        await Notifications.cancelAllScheduledNotificationsAsync();
    }

    /**
     * Get notification preferences
     */
    getPreferences(): NotificationPreferences {
        return this.preferences;
    }

    /**
     * Update notification preferences
     */
    async updatePreferences(prefs: Partial<NotificationPreferences>): Promise<void> {
        this.preferences = { ...this.preferences, ...prefs };
        // Could save to AsyncStorage or Supabase here
    }

    /**
     * Add notification received listener
     */
    addNotificationReceivedListener(
        callback: (notification: Notifications.Notification) => void
    ): Notifications.EventSubscription {
        return Notifications.addNotificationReceivedListener(callback);
    }

    /**
     * Add notification response listener (when user taps notification)
     */
    addNotificationResponseListener(
        callback: (response: Notifications.NotificationResponse) => void
    ): Notifications.EventSubscription {
        return Notifications.addNotificationResponseReceivedListener(callback);
    }
}

// Singleton instance
export const notificationService = new NotificationService();

// Hook for using notifications in components
export function useNotifications() {
    return {
        requestPermission: () => notificationService.requestPermission(),
        register: () => notificationService.registerForPushNotifications(),
        savePushToken: (userId: string) => notificationService.savePushToken(userId),
        scheduleReminder: (eventId: string, title: string, date: Date, hours?: number) =>
            notificationService.scheduleEventReminder(eventId, title, date, hours),
        showTest: () => notificationService.showTestNotification(),
        cancel: (id: string) => notificationService.cancelNotification(id),
        cancelAll: () => notificationService.cancelAllNotifications(),
    };
}
