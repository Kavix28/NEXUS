/**
 * Code Diff Viewer Component
 * 
 * Displays code changes with line-by-line diff view.
 * Professional, clear, explicit controls.
 * 
 * Features:
 * - Side-by-side or unified diff view
 * - Syntax highlighting
 * - Line numbers
 * - Apply/Reject buttons
 * - Change explanation
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

'use client';

import { useState } from 'react';
import { Check, X, ChevronDown, ChevronRight } from 'lucide-react';
import type { AICodeChange } from '@/lib/ai';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Diff line type
 */
type DiffLineType = 'added' | 'removed' | 'unchanged' | 'context';

/**
 * Diff line
 */
interface DiffLine {
    type: DiffLineType;
    oldLineNumber?: number;
    newLineNumber?: number;
    content: string;
}

/**
 * Diff Viewer Props
 */
interface DiffViewerProps {
    change: AICodeChange;
    onApply?: () => void;
    onReject?: () => void;
    showActions?: boolean;
    defaultExpanded?: boolean;
}

/**
 * Code Diff Viewer Component
 */
export function CodeDiffViewer({
    change,
    onApply,
    onReject,
    showActions = true,
    defaultExpanded = true,
}: DiffViewerProps) {
    const [expanded, setExpanded] = useState(defaultExpanded);
    const [applied, setApplied] = useState(false);
    const [rejected, setRejected] = useState(false);

    // Generate diff lines
    const diffLines = generateDiffLines(change.original, change.modified);

    /**
     * Handle apply
     */
    const handleApply = () => {
        setApplied(true);
        setRejected(false);
        onApply?.();
    };

    /**
     * Handle reject
     */
    const handleReject = () => {
        setRejected(true);
        setApplied(false);
        onReject?.();
    };

    return (
        <div className="code-diff-viewer rounded border border-[#3e3e3e] bg-[#1e1e1e] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3e3e3e] bg-[#2d2d2d] px-3 py-2">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center gap-2 text-sm font-mono text-gray-300 hover:text-gray-100"
                >
                    {expanded ? (
                        <ChevronDown className="h-4 w-4" />
                    ) : (
                        <ChevronRight className="h-4 w-4" />
                    )}

                    <span>
                        {change.fileName || change.fileId || 'Code change'}
                        {change.startLine && change.endLine && (
                            <span className="text-gray-500">
                                {' '}(lines {change.startLine}-{change.endLine})
                            </span>
                        )}
                    </span>
                </button>

                {/* Status badge */}
                {applied && (
                    <span className="text-xs text-green-500 flex items-center gap-1">
                        <Check className="h-3 w-3" />
                        Applied
                    </span>
                )}
                {rejected && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                        <X className="h-3 w-3" />
                        Rejected
                    </span>
                )}
            </div>

            {/* Explanation */}
            {expanded && change.explanation && (
                <div className="border-b border-[#2d2d2d] bg-[#252525] px-3 py-2">
                    <div className="text-xs text-gray-400">{change.explanation}</div>
                    {change.confidence !== undefined && (
                        <div className="mt-1 text-xs text-gray-500">
                            Confidence: {Math.round(change.confidence * 100)}%
                        </div>
                    )}
                </div>
            )}

            {/* Diff content */}
            {expanded && (
                <div className="overflow-x-auto">
                    <div className="font-mono text-sm">
                        {diffLines.map((line, idx) => (
                            <DiffLineComponent key={idx} line={line} />
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            {expanded && showActions && !applied && !rejected && (
                <div className="flex items-center justify-end gap-2 border-t border-[#3e3e3e] bg-[#2d2d2d] px-3 py-2">
                    <Button
                        onClick={handleReject}
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-gray-400 hover:text-gray-200"
                    >
                        <X className="mr-1 h-3 w-3" />
                        Reject
                    </Button>

                    <Button
                        onClick={handleApply}
                        size="sm"
                        className="h-7 bg-green-600 hover:bg-green-700 text-xs"
                    >
                        <Check className="mr-1 h-3 w-3" />
                        Apply
                    </Button>
                </div>
            )}
        </div>
    );
}

/**
 * Diff Line Component
 */
function DiffLineComponent({ line }: { line: DiffLine }) {
    const bgColor = {
        added: 'bg-[#1a4f3a]',
        removed: 'bg-[#4b1818]',
        unchanged: 'bg-transparent',
        context: 'bg-transparent',
    }[line.type];

    const textColor = {
        added: 'text-[#4ec9b0]',
        removed: 'text-[#f48771]',
        unchanged: 'text-gray-300',
        context: 'text-gray-500',
    }[line.type];

    const linePrefix = {
        added: '+',
        removed: '-',
        unchanged: ' ',
        context: ' ',
    }[line.type];

    return (
        <div className={cn('flex', bgColor)}>
            {/* Line numbers */}
            <div className="flex-shrink-0 flex">
                <div className="w-12 px-2 text-right text-gray-600 select-none border-r border-[#3e3e3e]">
                    {line.oldLineNumber || ''}
                </div>
                <div className="w-12 px-2 text-right text-gray-600 select-none border-r border-[#3e3e3e]">
                    {line.newLineNumber || ''}
                </div>
            </div>

            {/* Content */}
            <div className={cn('flex-1 px-2 py-0.5 whitespace-pre', textColor)}>
                <span className="select-none mr-2">{linePrefix}</span>
                <span>{line.content}</span>
            </div>
        </div>
    );
}

/**
 * Generate diff lines from original and modified code
 */
function generateDiffLines(
    original: string | undefined,
    modified: string
): DiffLine[] {
    // If no original, show all as added
    if (!original) {
        return modified.split('\n').map((content, idx) => ({
            type: 'added',
            newLineNumber: idx + 1,
            content,
        }));
    }

    // Simple line-by-line diff
    const originalLines = original.split('\n');
    const modifiedLines = modified.split('\n');
    const diffLines: DiffLine[] = [];

    // Simple algorithm: mark changed lines
    const maxLines = Math.max(originalLines.length, modifiedLines.length);

    for (let i = 0; i < maxLines; i++) {
        const oldLine = originalLines[i];
        const newLine = modifiedLines[i];

        if (oldLine === undefined && newLine !== undefined) {
            // Added line
            diffLines.push({
                type: 'added',
                newLineNumber: i + 1,
                content: newLine,
            });
        } else if (oldLine !== undefined && newLine === undefined) {
            // Removed line
            diffLines.push({
                type: 'removed',
                oldLineNumber: i + 1,
                content: oldLine,
            });
        } else if (oldLine !== newLine) {
            // Changed line (show as remove + add)
            diffLines.push({
                type: 'removed',
                oldLineNumber: i + 1,
                content: oldLine,
            });
            diffLines.push({
                type: 'added',
                newLineNumber: i + 1,
                content: newLine,
            });
        } else {
            // Unchanged line
            diffLines.push({
                type: 'unchanged',
                oldLineNumber: i + 1,
                newLineNumber: i + 1,
                content: oldLine,
            });
        }
    }

    return diffLines;
}

/**
 * Simplified Diff Viewer (just shows new code)
 */
export function SimpleDiffViewer({
    change,
    onApply,
    onReject,
    showActions = true,
}: DiffViewerProps) {
    const [applied, setApplied] = useState(false);
    const [rejected, setRejected] = useState(false);

    const handleApply = () => {
        setApplied(true);
        setRejected(false);
        onApply?.();
    };

    const handleReject = () => {
        setRejected(true);
        setApplied(false);
        onReject?.();
    };

    return (
        <div className="simple-diff-viewer rounded border border-[#3e3e3e] bg-[#252525] overflow-hidden">
            {/* Header */}
            <div className="border-b border-[#3e3e3e] px-3 py-2 bg-[#2d2d2d]">
                <div className="text-xs font-mono text-gray-400">
                    {change.fileName || 'Code suggestion'}
                </div>
            </div>

            {/* Code */}
            <div className="p-3">
                <pre className="text-sm font-mono text-gray-200 overflow-x-auto">
                    <code className={`language-${change.language}`}>
                        {change.modified}
                    </code>
                </pre>
            </div>

            {/* Explanation */}
            {change.explanation && (
                <div className="border-t border-[#3e3e3e] px-3 py-2 bg-[#1e1e1e]">
                    <div className="text-xs text-gray-400">{change.explanation}</div>
                </div>
            )}

            {/* Actions */}
            {showActions && !applied && !rejected && (
                <div className="flex items-center justify-end gap-2 border-t border-[#3e3e3e] bg-[#2d2d2d] px-3 py-2">
                    <Button
                        onClick={handleReject}
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                    >
                        <X className="mr-1 h-3 w-3" />
                        Reject
                    </Button>

                    <Button
                        onClick={handleApply}
                        size="sm"
                        className="h-7 bg-green-600 hover:bg-green-700 text-xs"
                    >
                        <Check className="mr-1 h-3 w-3" />
                        Apply
                    </Button>
                </div>
            )}

            {/* Status */}
            {applied && (
                <div className="border-t border-green-900 bg-green-950/30 px-3 py-2">
                    <div className="text-xs text-green-500 flex items-center gap-1">
                        <Check className="h-3 w-3" />
                        Change applied to editor
                    </div>
                </div>
            )}
            {rejected && (
                <div className="border-t border-red-900 bg-red-950/30 px-3 py-2">
                    <div className="text-xs text-red-500 flex items-center gap-1">
                        <X className="h-3 w-3" />
                        Change rejected
                    </div>
                </div>
            )}
        </div>
    );
}
