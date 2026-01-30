/**
 * Centralized Error Handler
 *
 * Provides consistent error handling across the application.
 * Categorizes errors and routes them appropriately.
 */

type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

interface ErrorContext {
    scope?: string;
    userId?: string;
    roomId?: string;
    action?: string;
    metadata?: Record<string, unknown>;
}

interface HandledError {
    id: string;
    timestamp: number;
    severity: ErrorSeverity;
    message: string;
    originalError: Error;
    context: ErrorContext;
    userMessage: string;
}

class ErrorHandler {
    private errors: HandledError[] = [];
    private maxErrors = 100;

    handle(
        error: Error,
        severity: ErrorSeverity = 'error',
        context: ErrorContext = {},
        userMessage?: string
    ): HandledError {
        const handledError: HandledError = {
            id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
            timestamp: Date.now(),
            severity,
            message: error.message,
            originalError: error,
            context,
            userMessage: userMessage || this.getUserFriendlyMessage(error, severity),
        };

        this.errors.push(handledError);
        if (this.errors.length > this.maxErrors) {
            this.errors.shift();
        }

        if (process.env.NODE_ENV === 'development') {
            console.error(`[Error:${severity}]`, {
                message: error.message,
                stack: error.stack,
                context,
            });
        }

        if (process.env.NODE_ENV === 'production' && severity === 'critical') {
            this.sendToErrorTracking(handledError);
        }

        return handledError;
    }

    private getUserFriendlyMessage(error: Error, severity: ErrorSeverity): string {
        if (error.message.includes('fetch') || error.message.includes('network')) {
            return 'Network connection issue. Please check your internet connection.';
        }

        if (error.message.includes('timeout')) {
            return 'The operation took too long. Please try again.';
        }

        if (
            error.message.includes('permission') ||
            error.message.includes('unauthorized')
        ) {
            return "You don't have permission to perform this action.";
        }

        switch (severity) {
            case 'info':
                return "Something didn't work as expected.";
            case 'warning':
                return 'There was a problem, but you can continue working.';
            case 'error':
                return 'An error occurred. Please try again.';
            case 'critical':
                return 'A serious error occurred. Please refresh the page.';
            default:
                return 'An unexpected error occurred.';
        }
    }

    private sendToErrorTracking(error: HandledError): void {
        if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
            // Integrate Sentry here
        }
    }

    getRecentErrors(count: number = 10): HandledError[] {
        return this.errors.slice(-count);
    }

    clear(): void {
        this.errors = [];
    }

    getStats(): {
        total: number;
        bySeverity: Record<ErrorSeverity, number>;
    } {
        const stats = {
            total: this.errors.length,
            bySeverity: {
                info: 0,
                warning: 0,
                error: 0,
                critical: 0,
            } as Record<ErrorSeverity, number>,
        };

        this.errors.forEach((error) => {
            stats.bySeverity[error.severity]++;
        });

        return stats;
    }
}

export const errorHandler = new ErrorHandler();

export function handleInfo(
    error: Error,
    context?: ErrorContext,
    userMessage?: string
) {
    return errorHandler.handle(error, 'info', context, userMessage);
}

export function handleWarning(
    error: Error,
    context?: ErrorContext,
    userMessage?: string
) {
    return errorHandler.handle(error, 'warning', context, userMessage);
}

export function handleError(
    error: Error,
    context?: ErrorContext,
    userMessage?: string
) {
    return errorHandler.handle(error, 'error', context, userMessage);
}

export function handleCritical(
    error: Error,
    context?: ErrorContext,
    userMessage?: string
) {
    return errorHandler.handle(error, 'critical', context, userMessage);
}
