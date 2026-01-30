'use client';

import React from 'react';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/components/ui/resizable';
import { useWorkspaceStore } from '@/lib/store/workspace-store';
import { PANEL_MIN_WIDTH, LEFT_PANEL_DEFAULT_WIDTH, RIGHT_PANEL_DEFAULT_WIDTH } from '@/lib/workspace-constants';
import { cn } from '@/lib/utils';

interface WorkspaceLayoutProps {
    leftPanel?: React.ReactNode;
    centerPanel: React.ReactNode;
    rightPanel?: React.ReactNode;
    bottomPanel?: React.ReactNode;
}

/**
 * WorkspaceLayout
 * 
 * A professional, multi-panel shell for the Nexus IDE.
 * Regions are deterministic and slots allow for non-destructive updates.
 */
export function WorkspaceLayout({
    leftPanel,
    centerPanel,
    rightPanel,
    bottomPanel
}: WorkspaceLayoutProps) {
    const { isLeftPanelOpen, isRightPanelOpen, isBottomPanelOpen } = useWorkspaceStore();

    return (
        <div className="flex h-full w-full overflow-hidden bg-background">
            <ResizablePanelGroup direction="horizontal" className="h-full">
                {/* LEFT PANEL: File Tree Slot */}
                {isLeftPanelOpen && (
                    <>
                        <ResizablePanel
                            defaultSize={(LEFT_PANEL_DEFAULT_WIDTH / window.innerWidth) * 100}
                            minSize={10}
                            className="bg-card/50 border-r"
                        >
                            <div className="h-full w-full overflow-hidden p-2">
                                {leftPanel || <div className="text-muted-foreground text-xs p-4 italic">Workspace (Empty)</div>}
                            </div>
                        </ResizablePanel>
                        <ResizableHandle withHandle className="bg-border" />
                    </>
                )}

                {/* CENTER + BOTTOM: Editor & Terminal Region */}
                <ResizablePanel defaultSize={70} minSize={20}>
                    <ResizablePanelGroup direction="vertical">
                        {/* CENTER PANEL: Editor Slot */}
                        <ResizablePanel defaultSize={75} minSize={20} className="relative overflow-hidden">
                            {centerPanel}
                        </ResizablePanel>

                        {/* BOTTOM PANEL: Terminal/Preview Slot */}
                        {isBottomPanelOpen && (
                            <>
                                <ResizableHandle withHandle className="bg-border" />
                                <ResizablePanel defaultSize={25} minSize={10} className="bg-card/30 border-t">
                                    <div className="h-full w-full overflow-hidden">
                                        {bottomPanel}
                                    </div>
                                </ResizablePanel>
                            </>
                        )}
                    </ResizablePanelGroup>
                </ResizablePanel>

                {/* RIGHT PANEL: AI Assistant Slot */}
                {isRightPanelOpen && (
                    <>
                        <ResizableHandle withHandle className="bg-border" />
                        <ResizablePanel
                            defaultSize={(RIGHT_PANEL_DEFAULT_WIDTH / window.innerWidth) * 100}
                            minSize={10}
                            className="bg-card/50 border-l"
                        >
                            <div className="h-full w-full overflow-hidden p-2">
                                {rightPanel || <div className="text-muted-foreground text-xs p-4 italic">Nexus AI (Reserved)</div>}
                            </div>
                        </ResizablePanel>
                    </>
                )}
            </ResizablePanelGroup>
        </div>
    );
}
