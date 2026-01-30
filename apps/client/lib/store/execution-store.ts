/**
 * Execution Store
 * 
 * Centralized state management for workspace code execution.
 * Implements a clean state machine: idle → running → success/error → idle
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import { create } from 'zustand';

/**
 * Execution state machine states
 */
export enum ExecutionState {
    IDLE = 'idle',
    RUNNING = 'running',
    SUCCESS = 'success',
    ERROR = 'error',
}

/**
 * Error types for clear differentiation
 */
export enum ExecutionErrorType {
    BUILD_ERROR = 'build_error',      // Compilation/build failed
    RUNTIME_ERROR = 'runtime_error',  // Code executed but threw error
    SYSTEM_ERROR = 'system_error',    // Internal system error
    TIMEOUT_ERROR = 'timeout_error',  // Execution timed out
    NETWORK_ERROR = 'network_error',  // Network/API error
}

/**
 * Output line with timestamp and type
 */
export interface ExecutionOutput {
    timestamp: number;
    type: 'stdout' | 'stderr' | 'system';
    text: string;
}

/**
 * Execution error details
 */
export interface ExecutionError {
    type: ExecutionErrorType;
    message: string;
    details?: string;
    stack?: string;
}

/**
 * Execution metadata
 */
export interface ExecutionMetadata {
    workspaceId: string;
    language: string;
    entryPoint: string | null;
    startTime: number | null;
    endTime: number | null;
    exitCode: number | null;
}

/**
 * Execution Store Interface
 */
interface ExecutionStore {
    // State
    state: ExecutionState;
    output: ExecutionOutput[];
    error: ExecutionError | null;
    metadata: ExecutionMetadata | null;

    // Actions
    startExecution: (workspaceId: string, language: string, entryPoint: string | null) => void;
    appendOutput: (type: 'stdout' | 'stderr' | 'system', text: string) => void;
    setSuccess: (exitCode: number) => void;
    setError: (error: ExecutionError) => void;
    cancelExecution: () => void;
    reset: () => void;

    // Computed
    isRunning: () => boolean;
    duration: () => number | null;
    hasOutput: () => boolean;
}

/**
 * Execution Store
 */
export const useExecutionStore = create<ExecutionStore>((set, get) => ({
    // Initial state
    state: ExecutionState.IDLE,
    output: [],
    error: null,
    metadata: null,

    /**
     * Start execution
     */
    startExecution: (workspaceId, language, entryPoint) => {
        set({
            state: ExecutionState.RUNNING,
            output: [],
            error: null,
            metadata: {
                workspaceId,
                language,
                entryPoint,
                startTime: Date.now(),
                endTime: null,
                exitCode: null,
            },
        });
    },

    /**
     * Append output line
     */
    appendOutput: (type, text) => {
        set((state) => ({
            output: [
                ...state.output,
                {
                    timestamp: Date.now(),
                    type,
                    text,
                },
            ],
        }));
    },

    /**
     * Mark execution as successful
     */
    setSuccess: (exitCode) => {
        set((state) => ({
            state: ExecutionState.SUCCESS,
            metadata: state.metadata
                ? {
                    ...state.metadata,
                    endTime: Date.now(),
                    exitCode,
                }
                : null,
        }));
    },

    /**
     * Mark execution as failed
     */
    setError: (error) => {
        set((state) => ({
            state: ExecutionState.ERROR,
            error,
            metadata: state.metadata
                ? {
                    ...state.metadata,
                    endTime: Date.now(),
                }
                : null,
        }));
    },

    /**
     * Cancel execution
     */
    cancelExecution: () => {
        const state = get();

        if (state.state !== ExecutionState.RUNNING) {
            return;
        }

        set({
            state: ExecutionState.IDLE,
            metadata: state.metadata
                ? {
                    ...state.metadata,
                    endTime: Date.now(),
                }
                : null,
        });
    },

    /**
     * Reset to initial state
     */
    reset: () => {
        set({
            state: ExecutionState.IDLE,
            output: [],
            error: null,
            metadata: null,
        });
    },

    /**
     * Check if execution is running
     */
    isRunning: () => {
        return get().state === ExecutionState.RUNNING;
    },

    /**
     * Get execution duration in milliseconds
     */
    duration: () => {
        const { metadata } = get();
        if (!metadata || !metadata.startTime) return null;

        const endTime = metadata.endTime || Date.now();
        return endTime - metadata.startTime;
    },

    /**
     * Check if there is any output
     */
    hasOutput: () => {
        return get().output.length > 0;
    },
}));
