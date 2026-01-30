/**
 * Generic Error Boundary Component
 * 
 * Catches React errors and provides recovery options.
 * No stack traces exposed to users.
 */
'use client';

import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, RotateCcw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Props {
    children: ReactNode;
    fallback?: (error: Error, reset: () => void) => ReactNode;
    onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
    scope?: string; // For logging context
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        // Log error internally (not to console in production)
        const { scope, onError } = this.props;

        if (process.env.NODE_ENV === 'development') {
            console.error(`[ErrorBoundary${scope ? `:${scope}` : ''}]`, error, errorInfo);
        }

        // Call custom error handler if provided
        onError?.(error, errorInfo);

        // TODO: Send to error tracking service (Sentry)
        if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
            // Sentry.captureException(error, { tags: { scope } });
        }
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
    };

    handleReload = () => {
        window.location.reload();
    };

    handleHome = () => {
        window.location.href = '/';
    };

    render() {
        if (this.state.hasError) {
            // Use custom fallback if provided
            if (this.props.fallback) {
                return this.props.fallback(this.state.error!, this.handleReset);
            }

            // Default fallback UI
            return (
                <div className="flex items-center justify-center min-h-[400px] p-8">
                    <Alert variant="destructive" className="max-w-2xl">
                        <AlertTriangle className="h-5 w-5" />
                        <AlertTitle className="text-lg font-semibold">
                            Something went wrong
                        </AlertTitle>
                        <AlertDescription className="mt-3 space-y-4">
                            <p className="text-sm">
                                {this.props.scope
                                    ? `The ${this.props.scope} encountered an error and couldn't load.`
                                    : 'An unexpected error occurred.'}
                            </p>

                            {/* Only show error message in development */}
                            {process.env.NODE_ENV === 'development' && this.state.error && (
                                <div className="p-3 bg-destructive/10 rounded-md font-mono text-xs">
                                    {this.state.error.message}
                                </div>
                            )}

                            <div className="flex gap-2 mt-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={this.handleReset}
                                    className="gap-2"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    Try Again
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={this.handleReload}
                                    className="gap-2"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                    Reload Page
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={this.handleHome}
                                    className="gap-2"
                                >
                                    <Home className="h-4 w-4" />
                                    Go Home
                                </Button>
                            </div>
                        </AlertDescription>
                    </Alert>
                </div>
            );
        }

        return this.props.children;
    }
}
