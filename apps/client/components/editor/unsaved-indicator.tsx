/**
 * Unsaved Changes Indicator
 * 
 * Shows a visual indicator when the current file has unsaved changes.
 * Integrates with EditorModelManager to track dirty state.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

'use client';

import { useEffect, useState } from 'react';
import { getEditorModelManager } from '@/lib/editor/model-manager';
import { useWorkspaceStore } from '@/lib/store/workspace-store';

export function UnsavedChangesIndicator() {
    const { activeFileId } = useWorkspaceStore();
    const [isDirty, setIsDirty] = useState(false);

    useEffect(() => {
        if (!activeFileId) {
            setIsDirty(false);
            return;
        }

        // Check dirty state initially
        const modelManager = getEditorModelManager();
        const initiallyDirty = modelManager.isDirty(activeFileId);
        setIsDirty(initiallyDirty);

        // Poll for changes (since we don't have direct event subscription)
        const interval = setInterval(() => {
            const currentlyDirty = modelManager.isDirty(activeFileId);
            setIsDirty(currentlyDirty);
        }, 500); // Check every 500ms

        return () => clearInterval(interval);
    }, [activeFileId]);

    if (!isDirty) return null;

    return (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-2 px-3 py-1.5 bg-yellow-500/90 text-yellow-950 text-xs font-medium rounded-md shadow-lg backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-700 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-yellow-700" />
            </span>
            <span>Unsaved changes</span>
        </div>
    );
}

/**
 * Dirty Files Counter
 * 
 * Shows total number of files with unsaved changes.
 * Useful for status bar or save-all functionality.
 */
export function DirtyFilesCounter() {
    const [dirtyCount, setDirtyCount] = useState(0);

    useEffect(() => {
        const updateCount = () => {
            const modelManager = getEditorModelManager();
            const dirtyFiles = modelManager.getDirtyFiles();
            setDirtyCount(dirtyFiles.length);
        };

        // Update initially
        updateCount();

        // Poll for changes
        const interval = setInterval(updateCount, 1000);

        return () => clearInterval(interval);
    }, []);

    if (dirtyCount === 0) return null;

    return (
        <div className="flex items-center gap-1.5 text-xs text-yellow-600">
            <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-500 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-yellow-500" />
            </span>
            <span>
                {dirtyCount} unsaved {dirtyCount === 1 ? 'file' : 'files'}
            </span>
        </div>
    );
}
