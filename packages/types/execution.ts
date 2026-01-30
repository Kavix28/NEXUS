/**
 * Nexus Execution System Types
 * 
 * Defines execution plans and language configurations for workspace execution.
 */

export type OutputMode = 'terminal' | 'preview';
export type CompilationStrategy = 'none' | 'required' | 'optional';

/**
 * A file reference for execution
 */
export interface FileReference {
    fileId: string;
    name: string;
    path: string;
    content: string;
}

/**
 * Execution plan for running a workspace project
 */
export interface ExecutionPlan {
    language: string;
    files: FileReference[];
    entryFile: FileReference;
    runCommand: string;
    outputMode: OutputMode;
    environmentVars?: Record<string, string>;
    compileCommand?: string;
}

/**
 * Result of execution plan generation
 */
export interface ExecutionPlanResult {
    success: boolean;
    plan?: ExecutionPlan;
    error?: string;
}
