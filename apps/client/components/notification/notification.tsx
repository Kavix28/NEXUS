/**
 * Notification Toast Component
 * 
 * Calm, non-intrusive notification display.
 */
'use client';

import React from 'react';
import type { Notification } from '@nexus/types/notification';
import { X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface NotificationToastProps {
    notification: Notification;
    onDismiss: (id: string) => void;
}

export function NotificationToast({ notification, onDismiss }: NotificationToastProps) {
    const { id, severity, title, message, action, dismissible } = notification;

    // Severity styles
    const severityConfig = {
        info: {
            icon: Info,
            bg: 'bg-blue-50 dark:bg-blue-950/50',
            border: 'border-blue-200 dark:border-blue-800',
            iconColor: 'text-blue-600 dark:text-blue-400',
            titleColor: 'text-blue-900 dark:text-blue-100',
        },
        success: {
            icon: CheckCircle,
            bg: 'bg-green-50 dark:bg-green-950/50',
            border: 'border-green-200 dark:border-green-800',
            iconColor: 'text-green-600 dark:text-green-400',
            titleColor: 'text-green-900 dark:text-green-100',
        },
        warning: {
            icon: AlertTriangle,
            bg: 'bg-amber-50 dark:bg-amber-950/50',
            border: 'border-amber-200 dark:border-amber-800',
            iconColor: 'text-amber-600 dark:text-amber-400',
            titleColor: 'text-amber-900 dark:text-amber-100',
        },
        error: {
            icon: AlertCircle,
            bg: 'bg-red-50 dark:bg-red-950/50',
            border: 'border-red-200 dark:border-red-800',
            iconColor: 'text-red-600 dark:text-red-400',
            titleColor: 'text-red-900 dark:text-red-100',
        },
    };

    const config = severityConfig[severity];
    const Icon = config.icon;

    return (
        <div
            className={cn(
                'w-full max-w-sm rounded-lg border p-4 shadow-lg backdrop-blur-sm',
                'animate-in slide-in-from-right-full duration-300',
                config.bg,
                config.border
            )}
            role="alert"
        >
            <div className="flex items-start gap-3">
                {/* Icon */}
                <Icon className={cn('h-5 w-5 flex-shrink-0 mt-0.5', config.iconColor)} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h4 className={cn('font-semibold text-sm', config.titleColor)}>
                        {title}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                        {message}
                    </p>

                    {/* Action Button */}
                    {action && (
                        <Button
                            variant="link"
                            size="sm"
                            onClick={() => {
                                action.onClick();
                                onDismiss(id);
                            }}
                            className="px-0 h-auto mt-2 text-sm font-medium"
                        >
                            {action.label} →
                        </Button>
                    )}
                </div>

                {/* Dismiss Button */}
                {dismissible && (
                    <button
                        onClick={() => onDismiss(id)}
                        className={cn(
                            'flex-shrink-0 rounded-md p-1 hover:bg-black/5 dark:hover:bg-white/5 transition-colors',
                            'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent'
                        )}
                        aria-label="Dismiss notification"
                    >
                        <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                )}
            </div>
        </div>
    );
}
