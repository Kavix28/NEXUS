/**
 * Notification Type Definitions
 * 
 * Defines the notification system types for Phase 4.
 */

export type NotificationSeverity = 'info' | 'warning' | 'error' | 'success';
export type NotificationScope = 'global' | 'workspace' | 'editor' | 'ai';

export interface NotificationAction {
    label: string;
    onClick: () => void;
}

export interface Notification {
    id: string;
    severity: NotificationSeverity;
    title: string;
    message: string;
    action?: NotificationAction;
    dismissible: boolean;
    duration?: number; // Auto-dismiss time in ms (0 = no auto-dismiss)
    scope?: NotificationScope;
    timestamp: number;
}

export interface NotificationOptions {
    action?: NotificationAction;
    dismissible?: boolean;
    duration?: number;
    scope?: NotificationScope;
}
