/**
 * Monaco Editor Model Manager
 * 
 * Manages the lifecycle of Monaco editor models for multi-file editing.
 * 
 * Responsibilities:
 * - Create one model per file
 * - Track model state (content, dirty flag, view state)
 * - Switch active model without remounting editor
 * - Dispose unused models safely
 * - Preserve cursor position and undo history per file
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import type * as monaco from 'monaco-editor';
import type { Monaco } from '@monaco-editor/react';

/**
 * Model state for a single file
 */
interface ModelState {
    fileId: string;
    model: monaco.editor.ITextModel;
    viewState: monaco.editor.ICodeEditorViewState | null;
    isDirty: boolean; // Has unsaved changes
    lastSyncedContent: string; // Content last synced with server
    lastAccessedAt: number; // For LRU disposal
}

/**
 * Configuration for model manager
 */
interface ModelManagerConfig {
    maxCachedModels?: number; // Maximum models to keep in memory (default: 50)
    disposeDelay?: number; // Delay before disposing unused models in ms (default: 30000)
}

/**
 * Monaco Editor Model Manager
 * 
 * Singleton class that manages model lifecycle for multi-file editing.
 */
export class EditorModelManager {
    private monaco: Monaco | null = null;
    private editor: monaco.editor.IStandaloneCodeEditor | null = null;
    private models: Map<string, ModelState> = new Map();
    private disposables: monaco.IDisposable[] = [];
    private config: Required<ModelManagerConfig>;
    private pendingDisposals: Map<string, NodeJS.Timeout> = new Map();

    constructor(config: ModelManagerConfig = {}) {
        this.config = {
            maxCachedModels: config.maxCachedModels ?? 50,
            disposeDelay: config.disposeDelay ?? 30000, // 30 seconds
        };
    }

    /**
     * Initialize the manager with Monaco and editor instances
     */
    initialize(monaco: Monaco, editor: monaco.editor.IStandaloneCodeEditor): void {
        this.monaco = monaco;
        this.editor = editor;
    }

    /**
     * Get or create a model for a file
     */
    getOrCreateModel(
        fileId: string,
        content: string,
        language: string,
        filename: string,
        workspaceId: string
    ): monaco.editor.ITextModel {
        if (!this.monaco) {
            throw new Error('EditorModelManager not initialized. Call initialize() first.');
        }

        // Cancel any pending disposal for this file
        const pendingDisposal = this.pendingDisposals.get(fileId);
        if (pendingDisposal) {
            clearTimeout(pendingDisposal);
            this.pendingDisposals.delete(fileId);
        }

        // Return existing model if it exists
        const existing = this.models.get(fileId);
        if (existing) {
            existing.lastAccessedAt = Date.now();

            // Update content if it changed externally (and model isn't dirty)
            if (!existing.isDirty && existing.lastSyncedContent !== content) {
                existing.model.setValue(content);
                existing.lastSyncedContent = content;
            }

            return existing.model;
        }

        // Create new model
        const uri = this.monaco.Uri.file(`/${workspaceId}/${filename}`);
        const model = this.monaco.editor.createModel(content, language, uri);

        // Track content changes for dirty state
        const changeListener = model.onDidChangeContent(() => {
            const state = this.models.get(fileId);
            if (state) {
                state.isDirty = model.getValue() !== state.lastSyncedContent;
            }
        });

        this.disposables.push(changeListener);

        // Store model state
        this.models.set(fileId, {
            fileId,
            model,
            viewState: null,
            isDirty: false,
            lastSyncedContent: content,
            lastAccessedAt: Date.now(),
        });

        // Enforce max cached models limit
        this.enforceCacheLimit();

        return model;
    }

    /**
     * Switch to a different file's model
     */
    switchToModel(fileId: string): boolean {
        if (!this.editor) {
            console.warn('[EditorModelManager] Editor not initialized');
            return false;
        }

        const state = this.models.get(fileId);
        if (!state) {
            console.warn(`[EditorModelManager] Model not found for file: ${fileId}`);
            return false;
        }

        // Save current view state before switching
        const currentModel = this.editor.getModel();
        if (currentModel) {
            const currentFileId = this.getFileIdByModel(currentModel);
            if (currentFileId) {
                const currentState = this.models.get(currentFileId);
                if (currentState) {
                    currentState.viewState = this.editor.saveViewState();
                }
            }
        }

        // Set the new model
        this.editor.setModel(state.model);

        // Restore view state (cursor position, scroll position, etc.)
        if (state.viewState) {
            this.editor.restoreViewState(state.viewState);
        }

        // Focus the editor
        this.editor.focus();

        state.lastAccessedAt = Date.now();

        return true;
    }

    /**
     * Get current content of a file's model
     */
    getModelContent(fileId: string): string | null {
        const state = this.models.get(fileId);
        return state ? state.model.getValue() : null;
    }

    /**
     * Check if a file has unsaved changes
     */
    isDirty(fileId: string): boolean {
        return this.models.get(fileId)?.isDirty ?? false;
    }

    /**
     * Mark a file as saved (synced with server)
     */
    markSaved(fileId: string): void {
        const state = this.models.get(fileId);
        if (state) {
            state.isDirty = false;
            state.lastSyncedContent = state.model.getValue();
        }
    }

    /**
     * Get all dirty file IDs
     */
    getDirtyFiles(): string[] {
        return Array.from(this.models.entries())
            .filter(([_, state]) => state.isDirty)
            .map(([fileId]) => fileId);
    }

    /**
     * Update the language of a model
     */
    setModelLanguage(fileId: string, language: string): void {
        if (!this.monaco) return;

        const state = this.models.get(fileId);
        if (state) {
            this.monaco.editor.setModelLanguage(state.model, language);
        }
    }

    /**
     * Dispose a specific model
     */
    disposeModel(fileId: string): void {
        const state = this.models.get(fileId);
        if (!state) return;

        // Cancel any pending disposal
        const pendingDisposal = this.pendingDisposals.get(fileId);
        if (pendingDisposal) {
            clearTimeout(pendingDisposal);
            this.pendingDisposals.delete(fileId);
        }

        // Dispose the model
        state.model.dispose();
        this.models.delete(fileId);
    }

    /**
     * Schedule a model for disposal (delayed)
     * Useful when a file is closed but might be reopened soon
     */
    scheduleDisposal(fileId: string): void {
        // Don't dispose dirty models
        if (this.isDirty(fileId)) {
            console.warn(`[EditorModelManager] Cannot dispose dirty model: ${fileId}`);
            return;
        }

        // Cancel existing disposal timer
        const existing = this.pendingDisposals.get(fileId);
        if (existing) {
            clearTimeout(existing);
        }

        // Schedule disposal
        const timer = setTimeout(() => {
            this.disposeModel(fileId);
            this.pendingDisposals.delete(fileId);
        }, this.config.disposeDelay);

        this.pendingDisposals.set(fileId, timer);
    }

    /**
     * Dispose all models
     */
    disposeAll(): void {
        // Clear all pending disposals
        for (const timer of this.pendingDisposals.values()) {
            clearTimeout(timer);
        }
        this.pendingDisposals.clear();

        // Dispose all models
        for (const state of this.models.values()) {
            state.model.dispose();
        }
        this.models.clear();

        // Dispose all listeners
        for (const disposable of this.disposables) {
            disposable.dispose();
        }
        this.disposables = [];
    }

    /**
     * Get statistics about cached models
     */
    getStats() {
        return {
            totalModels: this.models.size,
            dirtyModels: this.getDirtyFiles().length,
            pendingDisposals: this.pendingDisposals.size,
            maxCached: this.config.maxCachedModels,
        };
    }

    /**
     * Get file ID by model instance
     */
    private getFileIdByModel(model: monaco.editor.ITextModel): string | null {
        for (const [fileId, state] of this.models.entries()) {
            if (state.model === model) {
                return fileId;
            }
        }
        return null;
    }

    /**
     * Enforce maximum cached models limit using LRU strategy
     */
    private enforceCacheLimit(): void {
        if (this.models.size <= this.config.maxCachedModels) {
            return;
        }

        // Sort models by last accessed time (LRU)
        const sortedModels = Array.from(this.models.entries())
            .sort(([, a], [, b]) => a.lastAccessedAt - b.lastAccessedAt);

        // Dispose oldest models that aren't dirty
        const toDispose = sortedModels
            .filter(([, state]) => !state.isDirty)
            .slice(0, this.models.size - this.config.maxCachedModels);

        for (const [fileId] of toDispose) {
            console.log(`[EditorModelManager] Disposing LRU model: ${fileId}`);
            this.disposeModel(fileId);
        }
    }
}

// Singleton instance
let instance: EditorModelManager | null = null;

/**
 * Get the singleton EditorModelManager instance
 */
export function getEditorModelManager(): EditorModelManager {
    if (!instance) {
        instance = new EditorModelManager();
    }
    return instance;
}

/**
 * Reset the singleton instance (useful for testing)
 */
export function resetEditorModelManager(): void {
    if (instance) {
        instance.disposeAll();
        instance = null;
    }
}
