/**
 * Execution Panel Component
 * 
 * Displays workspace execution output with professional UX.
 * Features:
 *  - Real-time output streaming
 *  - Clear execution state indication
 *  - Error differentiation (build vs runtime vs system)
 *  - Execution controls (Run, Stop, Clear)
 *  - Performance metrics (duration, exit code)
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

'use client';

import { useEffect, useRef } from 'react';
import { Play, Square, RotateCcw, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { useExecutionStore, ExecutionState, ExecutionErrorType } from '@/lib/store/execution-store';
import { useWorkspaceStore } from '@/lib/store/workspace-store';
import { getSocket } from '@/lib/socket';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ExecutionPanel() {
    const socket = getSocket();
    const outputEndRef = useRef<HTMLDivElement>(null);

    const { files, activeFileId, entryPoints } = useWorkspaceStore();
    const {
        state,
        output,
        error,
        metadata,
        startExecution,
        appendOutput,
        setSuccess,
        setError,
        cancelExecution,
        reset,
        isRunning,
        duration,
        hasOutput,
    } = useExecutionStore();

    // Auto-scroll to latest output
    useEffect(() => {
        if (outputEndRef.current) {
            outputEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [output]);

    // Socket event listeners
    useEffect(() => {
        if (!socket) return;

        // Execution started
        socket.on('execution-started', (data: { workspaceId: string; language: string; entryPoint: string | null }) => {
            startExecution(data.workspaceId, data.language, data.entryPoint);
        });

        // Output received
        socket.on('execution-output', (data: { stdout?: string; stderr?: string }) => {
            if (data.stdout) {
                appendOutput('stdout', data.stdout);
            }
            if (data.stderr) {
                appendOutput('stderr', data.stderr);
            }
        });

        // Execution completed successfully
        socket.on('execution-complete', (data: { exitCode: number }) => {
            setSuccess(data.exitCode);
        });

        // Execution failed
        socket.on('execution-error', (data: { type: ExecutionErrorType; message: string; details?: string }) => {
            setError({
                type: data.type,
                message: data.message,
                details: data.details,
            });
        });

        // Cleanup listeners
        return () => {
            socket.off('execution-started');
            socket.off('execution-output');
            socket.off('execution-complete');
            socket.off('execution-error');
        };
    }, [socket, startExecution, appendOutput, setSuccess, setError]);

    /**
     * Handle Run button click
     */
    const handleRun = () => {
        if (!socket) {
            appendOutput('system', '❌ Socket not connected');
            return;
        }

        // Emit run workspace event
        socket.emit('execute-workspace', {
            files: files.map(f => ({
                fileId: f.fileId,
                name: f.name,
                content: f.content,
                language: f.language,
            })),
            // entryPoints: Object.fromEntries(entryPoints),
        });
    };

    /**
     * Handle Stop button click
     */
    const handleStop = () => {
        if (!socket) return;

        socket.emit('cancel-execution');
        cancelExecution();
    };

    /**
     * Format duration
     */
    const formatDuration = (ms: number | null): string => {
        if (ms === null) return '-';

        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    };

    return (
        <div className="execution-panel flex h-full flex-col bg-[#1e1e1e]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2d2d2d] px-4 py-2">
                {/* Left: Title and State */}
                <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold text-gray-200">Output</h3>

                    {/* State indicator */}
                    <StateIndicator state={state} />

                    {/* Duration */}
                    {metadata && (
                        <span className="text-xs text-gray-500">
                            {formatDuration(duration())}
                        </span>
                    )}

                    {/* Exit code */}
                    {metadata && metadata.exitCode !== null && (
                        <span className={cn(
                            "text-xs font-mono",
                            metadata.exitCode === 0 ? "text-green-500" : "text-red-500"
                        )}>
                            exit {metadata.exitCode}
                        </span>
                    )}
                </div>

                {/* Right: Controls */}
                <div className="flex gap-2">
                    {!isRunning() ? (
                        <Button
                            onClick={handleRun}
                            size="sm"
                            disabled={files.length === 0}
                            className="h-7 bg-green-600 hover:bg-green-700 text-white"
                        >
                            <Play className="mr-1 h-3 w-3" />
                            Run Workspace
                        </Button>
                    ) : (
                        <Button
                            onClick={handleStop}
                            size="sm"
                            variant="destructive"
                            className="h-7"
                        >
                            <Square className="mr-1 h-3 w-3" />
                            Stop
                        </Button>
                    )}

                    <Button
                        onClick={reset}
                        size="sm"
                        variant="outline"
                        disabled={isRunning()}
                        className="h-7"
                    >
                        <RotateCcw className="h-3 w-3" />
                    </Button>
                </div>
            </div>

            {/* Output area */}
            <div className="flex-1 overflow-auto p-4 font-mono text-sm">
                {/* Empty state */}
                {!hasOutput() && !error && state === ExecutionState.IDLE && (
                    <div className="flex h-full items-center justify-center text-gray-500">
                        <div className="text-center">
                            <Play className="mx-auto mb-2 h-8 w-8 opacity-50" />
                            <p>Click "Run Workspace" to execute your code</p>
                            {files.length === 0 && (
                                <p className="mt-1 text-xs text-gray-600">
                                    No files in workspace
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* Running indicator */}
                {isRunning() && !hasOutput() && (
                    <div className="flex items-center gap-2 text-yellow-500">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-yellow-500" />
                        <span>Executing workspace...</span>
                    </div>
                )}

                {/* Output lines */}
                {output.map((line, idx) => (
                    <div
                        key={idx}
                        className={cn(
                            "whitespace-pre-wrap break-words",
                            line.type === 'stderr' && 'text-red-400',
                            line.type === 'stdout' && 'text-gray-200',
                            line.type === 'system' && 'text-blue-400'
                        )}
                    >
                        {line.text}
                    </div>
                ))}

                {/* Error display */}
                {error && (
                    <div className="mt-4 rounded border border-red-900 bg-red-950/30 p-3">
                        <div className="flex items-start gap-2">
                            <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
                            <div className="flex-1">
                                <div className="font-semibold text-red-500">
                                    {getErrorTypeLabel(error.type)}
                                </div>
                                <div className="mt-1 text-sm text-red-400">
                                    {error.message}
                                </div>
                                {error.details && (
                                    <div className="mt-2 text-xs text-gray-400">
                                        {error.details}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Success indicator */}
                {state === ExecutionState.SUCCESS && (
                    <div className="mt-4 rounded border border-green-900 bg-green-950/30 p-3">
                        <div className="flex items-center gap-2 text-green-500">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Execution completed successfully</span>
                        </div>
                    </div>
                )}

                {/* Auto-scroll anchor */}
                <div ref={outputEndRef} />
            </div>
        </div>
    );
}

/**
 * State indicator component
 */
function StateIndicator({ state }: { state: ExecutionState }) {
    switch (state) {
        case ExecutionState.IDLE:
            return (
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="h-2 w-2 rounded-full bg-gray-600" />
                    Ready
                </span>
            );

        case ExecutionState.RUNNING:
            return (
                <span className="flex items-center gap-1.5 text-xs text-yellow-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-500" />
                    Running
                </span>
            );

        case ExecutionState.SUCCESS:
            return (
                <span className="flex items-center gap-1.5 text-xs text-green-500">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Success
                </span>
            );

        case ExecutionState.ERROR:
            return (
                <span className="flex items-center gap-1.5 text-xs text-red-500">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    Error
                </span>
            );

        default:
            return null;
    }
}

/**
 * Get human-readable error type label
 */
function getErrorTypeLabel(type: ExecutionErrorType): string {
    switch (type) {
        case ExecutionErrorType.BUILD_ERROR:
            return 'Build Error';
        case ExecutionErrorType.RUNTIME_ERROR:
            return 'Runtime Error';
        case ExecutionErrorType.SYSTEM_ERROR:
            return 'System Error';
        case ExecutionErrorType.TIMEOUT_ERROR:
            return 'Timeout Error';
        case ExecutionErrorType.NETWORK_ERROR:
            return 'Network Error';
        default:
            return 'Error';
    }
}
