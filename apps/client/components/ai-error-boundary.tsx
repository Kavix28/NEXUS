/**
 * AI Panel Error Boundary
 * 
 * Isolates AI service failures.
 * Ensures AI errors don't crash the entire workspace.
 */
'use client';

import React, { ReactNode } from 'react';
import { Sparkles, RefreshCw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ErrorBoundary } from './error-boundary';

interface Props {
    children: ReactNode;
}

export function AIErrorBoundary({ children }: Props) {
    const customFallback = (error: Error, reset: () => void) => {
        return (
            <div className="flex items-center justify-center h-full w-full p-6">
                <Alert className="max-w-sm border-purple-500/50">
                    <AlertTriangle className="h-5 w-5 text-purple-500" />
                    <AlertTitle className="text-base font-semibold">
                        AI Service Error
                    </AlertTitle>
                    <AlertDescription className="mt-2 space-y-3">
                        <p className="text-xs text-muted-foreground">
                            The AI assistant encountered an issue. Your workspace and other
                            features continue to work normally.
                        </p>

                        {process.env.NODE_ENV === 'development' && (
                            <div className="p-2 bg-purple-500/10 rounded text-[10px] font-mono">
                                {error.message}
                            </div>
                        )}

                        <div className="flex gap-2 mt-3">
                            <Button
                                variant="default"
                                size="sm"
                                onClick={reset}
                                className="gap-2 text-xs"
                            >
                                <RefreshCw className="h-3 w-3" />
                                Retry
                            </Button>
                        </div>

                        <p className="text-[10px] text-muted-foreground mt-3">
                            If this persists, the AI service may be temporarily unavailable.
                        </p>
                    </AlertDescription>
                </Alert>
            </div>
        );
    };

    return (
        <ErrorBoundary
            scope="ai-panel"
            fallback={customFallback}
            onError={(error) => {
                // Log AI errors
                if (process.env.NODE_ENV === 'development') {
                    console.error('[AI Panel Error]', {
                        error: error.message,
                        stack: error.stack,
                    });
                }
            }}
        >
            {children}
        </ErrorBoundary>
    );
}
