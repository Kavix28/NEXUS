'use client';

import React from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { Button } from '@/components/ui/button';
import { AIDiff } from '@nexus/types/ai';
import { AlertCircle, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DiffViewerProps {
    diff: AIDiff;
    onAccept: () => void;
    onReject: () => void;
}

/**
 * Nexus Diff Viewer
 * 
 * Provides a professional, side-by-side comparison of AI proposed changes.
 * Ensures intentional engineering through explicit user approval.
 */
export function DiffViewer({ diff, onAccept, onReject }: DiffViewerProps) {
    const riskColor = {
        low: 'text-green-500',
        medium: 'text-yellow-500',
        high: 'text-red-500',
    }[diff.riskLevel];

    return (
        <div className="flex flex-col h-full border rounded-lg bg-card overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b bg-muted/50">
                <div className="flex flex-col">
                    <span className="text-sm font-semibold">Proposed Changes</span>
                    <div className="flex items-center gap-2 mt-1">
                        <span className={cn("text-xs font-medium uppercase", riskColor)}>
                            Risk: {diff.riskLevel}
                        </span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{diff.summary}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={onReject} className="h-8 gap-1">
                        <X className="size-3" />
                        Reject
                    </Button>
                    <Button size="sm" onClick={onAccept} className="h-8 gap-1 bg-primary">
                        <Check className="size-3" />
                        Apply Changes
                    </Button>
                </div>
            </div>

            {/* Monaco Diff Editor */}
            <div className="flex-1 min-h-[300px]">
                <DiffEditor
                    original={diff.before}
                    modified={diff.after}
                    language="javascript" // TODO: Detect from file extension
                    theme="vs-dark"
                    options={{
                        renderSideBySide: true,
                        readOnly: true,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        minimap: { enabled: false },
                    }}
                />
            </div>

            {/* Safety Footer */}
            <div className="p-2 border-t bg-muted/30 flex items-center gap-2">
                <AlertCircle className="size-3 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground italic">
                    Applying these changes will synchronize across all room participants.
                </span>
            </div>
        </div>
    );
}
