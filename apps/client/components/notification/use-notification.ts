/**
 * useNotification Hook
 * 
 * React hook for accessing the notification system.
 */

import { useEffect, useState } from 'react';
import { notificationManager } from '@/lib/notification-manager';
import type { Notification, NotificationOptions } from '@nexus/types/notification';

export function useNotification() {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        // Subscribe to notification changes
        const unsubscribe = notificationManager.subscribe(setNotifications);

        // Initial load
        setNotifications(notificationManager.getVisible());

        return unsubscribe;
    }, []);

    return {
        notifications,
        notify: {
            info: (title: string, message: string, options?: NotificationOptions) =>
                notificationManager.info(title, message, options),
            success: (title: string, message: string, options?: NotificationOptions) =>
                notificationManager.success(title, message, options),
            warning: (title: string, message: string, options?: NotificationOptions) =>
                notificationManager.warning(title, message, options),
            error: (title: string, message: string, options?: NotificationOptions) =>
                notificationManager.error(title, message, options),
        },
        dismiss: (id: string) => notificationManager.dismiss(id),
        dismissAll: () => notificationManager.dismissAll(),
    };
}
