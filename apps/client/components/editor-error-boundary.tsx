/**
 * Editor Error Boundary
 * 
 * Isolates Monaco Editor failures.
 * Provides editor-specific recovery without affecting other panels.
 */
'use client';

import React, { ReactNode } from 'react';
import { FileCode, RefreshCw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ErrorBoundary } from './error-boundary';

interface Props {
    children: ReactNode;
}

export function EditorErrorBoundary({ children }: Props) {
    const customFallback = (error: Error, reset: () => void) => {
        return (
            <div className="flex items-center justify-center h-full w-full bg-muted/20 p-8">
                <Alert className="max-w-md border-amber-500/50">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <AlertTitle className="text-lg font-semibold">
                        Editor Failed to Load
                    </AlertTitle>
                    <AlertDescription className="mt-3 space-y-3">
                        <p className="text-sm text-muted-foreground">
                            The code editor encountered an error. Other workspace features
                            continue to work normally.
                        </p>

                        {process.env.NODE_ENV === 'development' && (
                            <div className="p-2 bg-amber-500/10 rounded text-xs font-mono">
                                {error.message}
                            </div>
                        )}

                        <div className="flex gap-2 mt-4">
                            <Button
                                variant="default"
                                size="sm"
                                onClick={reset}
                                className="gap-2"
                            >
                                <RefreshCw className="h-4 w-4" />
                                Reload Editor
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.location.reload()}
                                className="gap-2"
                            >
                                Reload Page
                            </Button>
                        </div>
                    </AlertDescription>
                </Alert>
            </div>
        );
    };

    return (
        <ErrorBoundary
            scope="editor"
            fallback={customFallback}
            onError={(error) => {
                // Log editor errors
                if (process.env.NODE_ENV === 'development') {
                    console.error('[Editor Error]', {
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
