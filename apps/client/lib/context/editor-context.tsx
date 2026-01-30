/**
 * Editor Context
 * 
 * Provides access to Monaco editor instance across components.
 * Allows AI panel to access editor for context and code insertion.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

'use client';

import { createContext, useContext, useRef, type RefObject, type ReactNode } from 'react';
import type * as monaco from 'monaco-editor';

/**
 * Editor context value
 */
interface EditorContextValue {
    editorRef: RefObject<monaco.editor.IStandaloneCodeEditor | null>;
}

/**
 * Editor context
 */
const EditorContext = createContext<EditorContextValue | null>(null);

/**
 * Editor Provider
 * 
 * Wrap your IDE layout with this provider to share Monaco editor instance.
 */
export function EditorProvider({ children }: { children: ReactNode }) {
    const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

    return (
        <EditorContext.Provider value={{ editorRef }}>
            {children}
        </EditorContext.Provider>
    );
}

/**
 * Hook to access editor instance
 * 
 * @returns Editor ref that can be used to access Monaco editor
 * 
 * @example
 * const { editorRef } = useEditor();
 * const selection = editorRef.current?.getSelection();
 */
export function useEditor() {
    const context = useContext(EditorContext);

    if (!context) {
        throw new Error('useEditor must be used within EditorProvider');
    }

    return context;
}
