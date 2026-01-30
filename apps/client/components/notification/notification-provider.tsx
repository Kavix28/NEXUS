/**
 * Notification Provider
 * 
 * Global notification container positioned at top-right.
 */
'use client';

import React from 'react';
import { useNotification } from './use-notification';
import { NotificationToast } from './notification';

export function NotificationProvider() {
    const { notifications, dismiss } = useNotification();

    if (notifications.length === 0) {
        return null;
    }

    return (
        <div
            className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none"
            role="region"
            aria-label="Notifications"
        >
            {notifications.map((notification) => (
                <div key={notification.id} className="pointer-events-auto">
                    <NotificationToast
                        notification={notification}
                        onDismiss={dismiss}
                    />
                </div>
            ))}
        </div>
    );
}
