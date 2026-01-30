/**
 * Nexus Execution Service
 * 
 * Orchestrates workspace execution based on language and entry points.
 * Generates execution plans for multi-file projects.
 * 
 * Phase 3: Execution Orchestration
 */

import type { Socket, Server } from 'socket.io';
import type { ExecutionPlan, ExecutionPlanResult, FileReference } from '@nexus/types/execution';
import type { FileNode } from '@nexus/types/workspace';
import { getWorkspace, getActiveFile, getEntryPointFile } from './workspace-service';
import { getLanguageConfig, getLanguageByExtension } from '@/config/language-registry';

/**
 * Detect primary language of workspace
 * Uses active file's language, or falls back to entry point languages
 */
function detectWorkspaceLanguage(roomId: string): string | null {
    const workspace = getWorkspace(roomId);
    if (!workspace) return null;

    // Use active file's language
    const activeFile = getActiveFile(roomId);
    if (activeFile) {
        return activeFile.language;
    }

    // Fallback to first entry point language
    const firstEntry = Array.from(workspace.entryPoints.keys())[0];
    return firstEntry || null;
}

/**
 * Find entry point file for execution
 * 
 * Priority:
 * 1. Explicit entry point for language
 * 2. Language config pattern matching
 * 3. Active file (if executable)
 * 4. First file of detected language
 */
function findEntryPoint(roomId: string, language: string): FileNode | null {
    const workspace = getWorkspace(roomId);
    if (!workspace) return null;

    // Check explicit entry point
    const explicitEntry = getEntryPointFile(roomId, language);
    if (explicitEntry) return explicitEntry;

    // Get language config
    const config = getLanguageConfig(language);
    if (!config) return null;

    const allFiles = Array.from(workspace.files.values());
    const languageFiles = allFiles.filter(f => f.language === language);

    // Pattern matching
    if (Array.isArray(config.entryFilePattern)) {
        for (const pattern of config.entryFilePattern) {
            const match = languageFiles.find(f => f.name === pattern);
            if (match) return match;
        }
    } else if (config.entryFilePattern instanceof RegExp) {
        const match = languageFiles.find(f =>
            (config.entryFilePattern as RegExp).test(f.name)
        );
        if (match) return match;
    }

    // Fallback to config's fallback logic
    const fallbackFiles: FileReference[] = languageFiles.map(f => ({
        fileId: f.fileId,
        name: f.name,
        path: f.path,
        content: f.content,
    }));

    const fallbackEntry = config.fallbackEntry(fallbackFiles);
    if (fallbackEntry) {
        return languageFiles.find(f => f.fileId === fallbackEntry.fileId) || null;
    }

    // Last resort: first file of language
    return languageFiles[0] || null;
}

/**
 * Convert FileNode to FileReference
 */
function toFileReference(file: FileNode): FileReference {
    return {
        fileId: file.fileId,
        name: file.name,
        path: file.path,
        content: file.content,
    };
}

/**
 * Generate execution plan for a workspace
 * 
 * @param roomId - Room/workspace ID
 * @returns ExecutionPlanResult with plan or error
 */
export function generateExecutionPlan(roomId: string): ExecutionPlanResult {
    const workspace = getWorkspace(roomId);

    if (!workspace) {
        return {
            success: false,
            error: 'Workspace not found',
        };
    }

    if (workspace.files.size === 0) {
        return {
            success: false,
            error: 'No files in workspace',
        };
    }

    // Detect language
    const language = detectWorkspaceLanguage(roomId);
    if (!language) {
        return {
            success: false,
            error: 'Could not detect workspace language',
        };
    }

    // Get language configuration
    const config = getLanguageConfig(language);
    if (!config) {
        return {
            success: false,
            error: `Unsupported language: ${language}`,
        };
    }

    // Find entry point
    const entryFile = findEntryPoint(roomId, language);
    if (!entryFile) {
        return {
            success: false,
            error: `No entry point found for ${config.name}`,
        };
    }

    // Gather all files
    const allFiles = Array.from(workspace.files.values()).map(toFileReference);

    // Generate execution command
    const runCommand = config.executionCommand(entryFile.name);

    // Build execution plan
    const plan: ExecutionPlan = {
        language: config.id,
        files: allFiles,
        entryFile: toFileReference(entryFile),
        runCommand,
        outputMode: config.outputMode,
    };

    // Add compilation if required
    if (config.compilationStrategy === 'required' && config.compileCommand) {
        plan.compileCommand = config.compileCommand(allFiles, toFileReference(entryFile));
    }

    // Add environment variables if needed
    if (language === 'javascript' || language === 'typescript') {
        plan.environmentVars = {
            NODE_ENV: 'development',
        };
    }

    return {
        success: true,
        plan,
    };
}

/**
 * Determine if workspace can be executed
 */
export function canExecuteWorkspace(roomId: string): boolean {
    const result = generateExecutionPlan(roomId);
    return result.success;
}

/**
 * Get execution mode for workspace (terminal or preview)
 */
export function getExecutionMode(roomId: string): 'terminal' | 'preview' | null {
    const result = generateExecutionPlan(roomId);
    return result.success && result.plan ? result.plan.outputMode : null;
}

/**
 * Handle workspace execution request
 * 
 * This function:
 * 1. Generates execution plan
 * 2. Routes to appropriate executor (Piston or client preview)
 * 3. Returns plan to client for execution
 */
export function executeWorkspace(socket: Socket, io: Server): void {
    const roomId = socket.data.roomId || Array.from(socket.rooms).find(r => r !== socket.id);

    if (!roomId) {
        socket.emit('execution-error', { error: 'Not in a room' });
        return;
    }

    const result = generateExecutionPlan(roomId);

    if (!result.success) {
        // Send error to room
        io.to(roomId).emit('execution-error', { error: result.error });
        return;
    }

    const plan = result.plan!;

    // Broadcast execution plan to room
    // Client will handle actual execution based on outputMode
    io.to(roomId).emit('execution-plan', plan);

    // For terminal output mode, client will call Piston API
    // For preview mode, client will update live preview
}

/**
 * Validate execution plan
 */
export function validateExecutionPlan(plan: ExecutionPlan): { valid: boolean; error?: string } {
    if (!plan.language) {
        return { valid: false, error: 'Missing language' };
    }

    if (!plan.entryFile) {
        return { valid: false, error: 'Missing entry file' };
    }

    if (!plan.files || plan.files.length === 0) {
        return { valid: false, error: 'No files in plan' };
    }

    if (!plan.runCommand) {
        return { valid: false, error: 'Missing run command' };
    }

    return { valid: true };
}

/**
 * Get supported languages
 */
export function getSupportedLanguages(): string[] {
    const { languageRegistry } = require('@/config/language-registry');
    return Array.from(languageRegistry.keys());
}
