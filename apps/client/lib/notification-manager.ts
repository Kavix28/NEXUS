/**
 * Notification Manager
 * 
 * Centralized notification management with queue and auto-dismiss.
 */

import type {
    Notification,
    NotificationSeverity,
    NotificationOptions,
} from '@nexus/types/notification';

type NotificationListener = (notifications: Notification[]) => void;

class NotificationManager {
    private notifications: Notification[] = [];
    private listeners: Set<NotificationListener> = new Set();
    private maxVisible = 3; // Maximum notifications visible at once
    private defaultDuration = 5000; // 5 seconds

    /**
     * Add a notification
     */
    private add(
        severity: NotificationSeverity,
        title: string,
        message: string,
        options: NotificationOptions = {}
    ): string {
        const notification: Notification = {
            id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            severity,
            title,
            message,
            dismissible: options.dismissible ?? true,
            duration: options.duration ?? this.defaultDuration,
            scope: options.scope,
            action: options.action,
            timestamp: Date.now(),
        };

        // Add to queue
        this.notifications.push(notification);

        // Notify listeners
        this.notifyListeners();

        // Auto-dismiss if duration is set
        if (notification.duration && notification.duration > 0) {
            setTimeout(() => {
                this.dismiss(notification.id);
            }, notification.duration);
        }

        return notification.id;
    }

    /**
     * Info notification
     */
    info(title: string, message: string, options?: NotificationOptions): string {
        return this.add('info', title, message, options);
    }

    /**
     * Success notification
     */
    success(title: string, message: string, options?: NotificationOptions): string {
        return this.add('success', title, message, options);
    }

    /**
     * Warning notification
     */
    warning(title: string, message: string, options?: NotificationOptions): string {
        return this.add('warning', title, message, {
            ...options,
            duration: options?.duration ?? 7000, // Warnings last longer
        });
    }

    /**
     * Error notification
     */
    error(title: string, message: string, options?: NotificationOptions): string {
        return this.add('error', title, message, {
            ...options,
            duration: options?.duration ?? 0, // Errors don't auto-dismiss by default
        });
    }

    /**
     * Dismiss a notification
     */
    dismiss(id: string): void {
        this.notifications = this.notifications.filter((n) => n.id !== id);
        this.notifyListeners();
    }

    /**
     * Dismiss all notifications
     */
    dismissAll(): void {
        this.notifications = [];
        this.notifyListeners();
    }

    /**
     * Get visible notifications (max 3)
     */
    getVisible(): Notification[] {
        return this.notifications.slice(-this.maxVisible);
    }

    /**
     * Get all notifications
     */
    getAll(): Notification[] {
        return this.notifications;
    }

    /**
     * Subscribe to notification changes
     */
    subscribe(listener: NotificationListener): () => void {
        this.listeners.add(listener);

        // Return unsubscribe function
        return () => {
            this.listeners.delete(listener);
        };
    }

    /**
     * Notify all listeners
     */
    private notifyListeners(): void {
        const visible = this.getVisible();
        this.listeners.forEach((listener) => listener(visible));
    }
}

// Global notification manager instance
export const notificationManager = new NotificationManager();
