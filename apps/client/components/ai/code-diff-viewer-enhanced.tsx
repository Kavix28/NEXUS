/**
 * Enhanced Code Diff Viewer with Syntax Highlighting
 * 
 * Professional diff viewer with:
 * - Syntax highlighting
 * - Copy code button
 * - Better diff algorithm
 * - Undo support
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

'use client';

import { useState } from 'react';
import { Check, X, ChevronDown, ChevronRight, Copy, RotateCcw } from 'lucide-react';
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
    onUndo?: () => void;
    showActions?: boolean;
    defaultExpanded?: boolean;
}

/**
 * Enhanced Diff Viewer Component
 */
export function EnhancedDiffViewer({
    change,
    onApply,
    onReject,
    onUndo,
    showActions = true,
    defaultExpanded = true,
}: DiffViewerProps) {
    const [expanded, setExpanded] = useState(defaultExpanded);
    const [applied, setApplied] = useState(false);
    const [rejected, setRejected] = useState(false);
    const [copied, setCopied] = useState(false);

    // Generate diff lines using improved algorithm
    const diffLines = generateImprovedDiff(change.original, change.modified);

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

    /**
     * Handle undo
     */
    const handleUndo = () => {
        setApplied(false);
        setRejected(false);
        onUndo?.();
    };

    /**
     * Handle copy code
     */
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(change.modified);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('[Diff] Failed to copy code:', err);
        }
    };

    return (
        <div className="enhanced-diff-viewer rounded border border-[#3e3e3e] bg-[#1e1e1e] overflow-hidden">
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

                <div className="flex items-center gap-2">
                    {/* Copy button */}
                    <button
                        onClick={handleCopy}
                        className="text-xs text-gray-400 hover:text-gray-200 flex items-center gap-1"
                        title="Copy code"
                    >
                        {copied ? (
                            <>
                                <Check className="h-3 w-3" />
                                Copied
                            </>
                        ) : (
                            <>
                                <Copy className="h-3 w-3" />
                                Copy
                            </>
                        )}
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
            </div>

            {/* Explanation */}
            {expanded && change.explanation && (
                <div className="border-b border-[#2d2d2d] bg-[#252525] px-3 py-2">
                    <div className="text-xs text-gray-400">{change.explanation}</div>
                    {change.confidence !== undefined && (
                        <div className="mt-1 flex items-center gap-2">
                            <div className="text-xs text-gray-500">
                                Confidence: {Math.round(change.confidence * 100)}%
                            </div>
                            <div className="flex-1 h-1 bg-[#3e3e3e] rounded overflow-hidden">
                                <div
                                    className={cn(
                                        'h-full transition-all',
                                        change.confidence >= 0.8 ? 'bg-green-500' :
                                            change.confidence >= 0.6 ? 'bg-yellow-500' :
                                                'bg-red-500'
                                    )}
                                    style={{ width: `${change.confidence * 100}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Diff content */}
            {expanded && (
                <div className="overflow-x-auto bg-[#1e1e1e]">
                    <div className="font-mono text-sm">
                        {diffLines.map((line, idx) => (
                            <DiffLineComponent key={idx} line={line} language={change.language} />
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            {expanded && showActions && (
                <div className="flex items-center justify-between border-t border-[#3e3e3e] bg-[#2d2d2d] px-3 py-2">
                    <div className="text-xs text-gray-500">
                        {diffLines.filter(l => l.type === 'added').length} additions, {' '}
                        {diffLines.filter(l => l.type === 'removed').length} deletions
                    </div>

                    <div className="flex items-center gap-2">
                        {applied && onUndo && (
                            <Button
                                onClick={handleUndo}
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs text-gray-400 hover:text-gray-200"
                            >
                                <RotateCcw className="mr-1 h-3 w-3" />
                                Undo
                            </Button>
                        )}

                        {!applied && !rejected && (
                            <>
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
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * Enhanced Diff Line Component with Syntax Highlighting
 */
function DiffLineComponent({ line, language }: { line: DiffLine; language: string }) {
    const bgColor = {
        added: 'bg-[#1a4f3a] hover:bg-[#1f5a42]',
        removed: 'bg-[#4b1818] hover:bg-[#5a1f1f]',
        unchanged: 'bg-transparent hover:bg-[#2d2d2d]',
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

    // Apply basic syntax highlighting
    const highlightedContent = applySyntaxHighlighting(line.content, language);

    return (
        <div className={cn('flex transition-colors', bgColor)}>
            {/* Line numbers */}
            <div className="flex-shrink-0 flex select-none">
                <div className="w-12 px-2 text-right text-gray-600 border-r border-[#3e3e3e]">
                    {line.oldLineNumber || ''}
                </div>
                <div className="w-12 px-2 text-right text-gray-600 border-r border-[#3e3e3e]">
                    {line.newLineNumber || ''}
                </div>
            </div>

            {/* Content */}
            <div className={cn('flex-1 px-2 py-0.5 whitespace-pre', textColor)}>
                <span className="select-none mr-2">{linePrefix}</span>
                <span dangerouslySetInnerHTML={{ __html: highlightedContent }} />
            </div>
        </div>
    );
}

/**
 * Improved diff algorithm (LCS-based)
 */
function generateImprovedDiff(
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

    const originalLines = original.split('\n');
    const modifiedLines = modified.split('\n');

    // Use LCS (Longest Common Subsequence) for better diff
    const lcs = longestCommonSubsequence(originalLines, modifiedLines);
    const diffLines: DiffLine[] = [];

    let oldIdx = 0;
    let newIdx = 0;
    let lcsIdx = 0;

    while (oldIdx < originalLines.length || newIdx < modifiedLines.length) {
        if (lcsIdx < lcs.length &&
            newIdx < modifiedLines.length &&
            modifiedLines[newIdx] === lcs[lcsIdx]) {
            // Unchanged line
            diffLines.push({
                type: 'unchanged',
                oldLineNumber: oldIdx + 1,
                newLineNumber: newIdx + 1,
                content: modifiedLines[newIdx],
            });
            oldIdx++;
            newIdx++;
            lcsIdx++;
        } else if (lcsIdx < lcs.length &&
            oldIdx < originalLines.length &&
            originalLines[oldIdx] === lcs[lcsIdx]) {
            // Added line
            diffLines.push({
                type: 'added',
                newLineNumber: newIdx + 1,
                content: modifiedLines[newIdx],
            });
            newIdx++;
        } else if (oldIdx < originalLines.length) {
            // Removed line
            diffLines.push({
                type: 'removed',
                oldLineNumber: oldIdx + 1,
                content: originalLines[oldIdx],
            });
            oldIdx++;
        } else {
            // Added line at end
            diffLines.push({
                type: 'added',
                newLineNumber: newIdx + 1,
                content: modifiedLines[newIdx],
            });
            newIdx++;
        }
    }

    return diffLines;
}

/**
 * Longest Common Subsequence algorithm
 */
function longestCommonSubsequence(arr1: string[], arr2: string[]): string[] {
    const m = arr1.length;
    const n = arr2.length;
    const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

    // Build LCS table
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (arr1[i - 1] === arr2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }

    // Backtrack to find LCS
    const lcs: string[] = [];
    let i = m;
    let j = n;

    while (i > 0 && j > 0) {
        if (arr1[i - 1] === arr2[j - 1]) {
            lcs.unshift(arr1[i - 1]);
            i--;
            j--;
        } else if (dp[i - 1][j] > dp[i][j - 1]) {
            i--;
        } else {
            j--;
        }
    }

    return lcs;
}

/**
 * Basic syntax highlighting
 */
function applySyntaxHighlighting(code: string, language: string): string {
    // Simple regex-based highlighting for common languages
    const keywords: Record<string, string[]> = {
        javascript: ['function', 'const', 'let', 'var', 'if', 'else', 'return', 'for', 'while', 'class', 'import', 'export', 'async', 'await'],
        typescript: ['function', 'const', 'let', 'var', 'if', 'else', 'return', 'for', 'while', 'class', 'import', 'export', 'async', 'await', 'interface', 'type'],
        python: ['def', 'class', 'if', 'else', 'elif', 'return', 'for', 'while', 'import', 'from', 'as', 'try', 'except'],
        java: ['public', 'private', 'class', 'void', 'static', 'if', 'else', 'return', 'for', 'while', 'import'],
    };

    const langKeywords = keywords[language] || keywords.javascript;

    let highlighted = code;

    // Escape HTML
    highlighted = highlighted.replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Highlight strings
    highlighted = highlighted.replace(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g,
        '<span style="color:#ce9178">$1$2$1</span>');

    // Highlight comments
    highlighted = highlighted.replace(/(\/\/.*$|\/\*[\s\S]*?\*\/)/gm,
        '<span style="color:#6a9955">$1</span>');

    // Highlight keywords
    langKeywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'g');
        highlighted = highlighted.replace(regex,
            `<span style="color:#569cd6">${keyword}</span>`);
    });

    // Highlight numbers
    highlighted = highlighted.replace(/\b(\d+)\b/g,
        '<span style="color:#b5cea8">$1</span>');

    return highlighted;
}
