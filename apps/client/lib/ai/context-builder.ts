/**
 * AI Context Builder
 * 
 * Utility to build AI context from workspace state.
 * Extracts relevant information for AI models.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import type { AIContext } from '@nexus/types/ai';
import type { FileNode } from '@nexus/types/workspace';
import type * as monaco from 'monaco-editor';

/**
 * Build AI context from workspace and editor state
 */
export function buildAIContext(params: {
    workspaceId: string;
    files: FileNode[];
    activeFileId: string | null;
    editor: monaco.editor.IStandaloneCodeEditor | null;
}): AIContext {
    const { workspaceId, files, activeFileId, editor } = params;

    // Get active file
    const activeFile = activeFileId
        ? files.find(f => f.fileId === activeFileId)
        : null;

    // Build file tree
    const fileTree = files.map(f => f.path + f.name);

    // Get selection if editor exists
    let selection: AIContext['selection'] = null;
    if (editor && activeFile) {
        const editorSelection = editor.getSelection();
        const model = editor.getModel();

        if (editorSelection && model && !editorSelection.isEmpty()) {
            const selectedText = model.getValueInRange(editorSelection);

            selection = {
                text: selectedText,
                startLine: editorSelection.startLineNumber,
                endLine: editorSelection.endLineNumber,
            };
        }
    }

    // Determine primary language
    const language = activeFile?.language || detectPrimaryLanguage(files);

    return {
        workspaceId,
        language,
        fileTree,
        activeFile: activeFile
            ? {
                name: activeFile.name,
                path: activeFile.path,
                language: activeFile.language,
                content: activeFile.content,
            }
            : null,
        selection,
    };
}

/**
 * Detect primary language from workspace files
 */
export function detectPrimaryLanguage(files: FileNode[]): string {
    if (files.length === 0) return 'text';

    // Count languages
    const languageCounts: Record<string, number> = {};
    for (const file of files) {
        languageCounts[file.language] = (languageCounts[file.language] || 0) + 1;
    }

    // Get most common
    let maxCount = 0;
    let primaryLanguage = 'text';

    for (const [language, count] of Object.entries(languageCounts)) {
        if (count > maxCount) {
            maxCount = count;
            primaryLanguage = language;
        }
    }

    return primaryLanguage;
}

/**
 * Get selection from editor
 */
export function getEditorSelection(
    editor: monaco.editor.IStandaloneCodeEditor | null
): { text: string; startLine: number; endLine: number } | null {
    if (!editor) return null;

    const selection = editor.getSelection();
    const model = editor.getModel();

    if (!selection || !model || selection.isEmpty()) {
        return null;
    }

    const selectedText = model.getValueInRange(selection);

    return {
        text: selectedText,
        startLine: selection.startLineNumber,
        endLine: selection.endLineNumber,
    };
}

/**
 * Truncate content to fit context window
 */
export function truncateContent(content: string, maxTokens: number): string {
    // Rough estimate: 1 token ≈ 4 characters
    const maxChars = maxTokens * 4;

    if (content.length <= maxChars) {
        return content;
    }

    return content.substring(0, maxChars) + '\n\n... (truncated)';
}

/**
 * Build minimal context (for quick requests)
 */
export function buildMinimalContext(params: {
    workspaceId: string;
    language: string;
    code?: string;
}): AIContext {
    return {
        workspaceId: params.workspaceId,
        language: params.language,
        fileTree: [],
        activeFile: params.code
            ? {
                name: 'untitled',
                path: '/',
                language: params.language,
                content: params.code,
            }
            : null,
        selection: null,
    };
}
