/**
 * Workspace Error Boundary
 *
 * Specialized error boundary for workspace-related failures.
 * Provides workspace-specific recovery actions.
 */
'use client';

import React, { ReactNode } from 'react';
import { FolderX, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ErrorBoundary } from './error-boundary';
import { getSocket } from '@/lib/socket';

interface Props {
    children: ReactNode;
    roomId?: string;
}

export function WorkspaceErrorBoundary({ children, roomId }: Props) {
    const handleResyncWorkspace = () => {
        if (!roomId) return;

        const socket = getSocket();
        socket.emit('sync-workspace');
        window.location.reload();
    };

    const customFallback = (error: Error, reset: () => void) => {
        return (
            <div className="flex items-center justify-center min-h-screen p-8">
                <Alert variant="destructive" className="max-w-2xl">
                    <FolderX className="h-6 w-6" />
                    <AlertTitle className="text-xl font-semibold">
                        Workspace Error
                    </AlertTitle>
                    <AlertDescription className="mt-4 space-y-4">
                        <p className="text-sm">
                            The workspace couldn&apos;t load properly. This might be due to:
                        </p>
                        <ul className="list-disc list-inside text-sm space-y-1 ml-2">
                            <li>Connection issues</li>
                            <li>Corrupted workspace data</li>
                            <li>Sync conflicts</li>
                        </ul>

                        {process.env.NODE_ENV === 'development' && (
                            <div className="p-3 bg-destructive/10 rounded-md font-mono text-xs mt-3">
                                {error.message}
                            </div>
                        )}

                        <div className="flex gap-2 mt-4">
                            <Button
                                variant="default"
                                size="sm"
                                onClick={handleResyncWorkspace}
                                className="gap-2"
                            >
                                <RefreshCw className="h-4 w-4" />
                                Resync Workspace
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={reset}
                                className="gap-2"
                            >
                                Try Again
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => (window.location.href = '/')}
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
    };

    return (
        <ErrorBoundary
            scope="workspace"
            fallback={customFallback}
            onError={(error, errorInfo) => {
                if (process.env.NODE_ENV === 'development') {
                    console.error('[Workspace Error]', {
                        roomId,
                        error: error.message,
                        stack: error.stack,
                        componentStack: errorInfo.componentStack,
                    });
                }
            }}
        >
            {children}
        </ErrorBoundary>
    );
}
