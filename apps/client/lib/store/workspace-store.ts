import { create } from 'zustand';
import { FileNode } from '@nexus/types/workspace';


interface WorkspaceStore {
    isLeftPanelOpen: boolean;
    isRightPanelOpen: boolean;
    isBottomPanelOpen: boolean;
    toggleLeftPanel: () => void;
    toggleRightPanel: () => void;
    toggleBottomPanel: () => void;
    setLeftPanel: (open: boolean) => void;
    setRightPanel: (open: boolean) => void;
    setBottomPanel: (open: boolean) => void;

    // Multi-File State (Phase 3)
    files: FileNode[];
    activeFileId: string | null;
    entryPoints: Map<string, string>; // language -> fileId

    // File Operations
    setActiveFile: (id: string | null) => void;
    setFiles: (files: FileNode[]) => void;
    addFile: (file: FileNode) => void;
    updateFileContent: (id: string, content: string) => void;
    renameFile: (id: string, newName: string) => void;
    deleteFile: (id: string) => void;
    setEntryPoint: (fileId: string, language: string) => void;

    // Workspace Sync
    syncWorkspace: (files: FileNode[], activeFileId: string | null, entryPoints: [string, string][]) => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
    isLeftPanelOpen: false, // Default closed (reserved for File Tree)
    isRightPanelOpen: true, // Default OPEN so AI Assistant is immediately visible
    isBottomPanelOpen: true, // Default open (Terminal)
    toggleLeftPanel: () => set((state) => ({ isLeftPanelOpen: !state.isLeftPanelOpen })),
    toggleRightPanel: () => set((state) => ({ isRightPanelOpen: !state.isRightPanelOpen })),
    toggleBottomPanel: () => set((state) => ({ isBottomPanelOpen: !state.isBottomPanelOpen })),
    setLeftPanel: (open) => set({ isLeftPanelOpen: open }),
    setRightPanel: (open) => set({ isRightPanelOpen: open }),
    setBottomPanel: (open) => set({ isBottomPanelOpen: open }),

    // Multi-File State
    files: [],
    activeFileId: null,
    entryPoints: new Map(),

    setActiveFile: (id) => set({ activeFileId: id }),

    setFiles: (files) => set({
        files,
        activeFileId: files.length > 0 ? (files[0].fileId ?? null) : null
    }),

    addFile: (file) => set((state) => ({
        files: [...state.files, file],
        activeFileId: state.activeFileId ?? file.fileId
    })),

    updateFileContent: (id, content) => set((state) => ({
        files: state.files.map(f =>
            f.fileId === id
                ? { ...f, content, modifiedAt: Date.now() }
                : f
        )
    })),

    renameFile: (id, newName) => set((state) => ({
        files: state.files.map(f =>
            f.fileId === id
                ? { ...f, name: newName, modifiedAt: Date.now() }
                : f
        )
    })),

    deleteFile: (id) => set((state) => {
        const newFiles = state.files.filter(f => f.fileId !== id);
        const newActiveId = state.activeFileId === id
            ? (newFiles[0]?.fileId ?? null)
            : state.activeFileId;

        return {
            files: newFiles,
            activeFileId: newActiveId
        };
    }),

    setEntryPoint: (fileId, language) => set((state) => {
        const newEntryPoints = new Map(state.entryPoints);
        newEntryPoints.set(language, fileId);

        return {
            files: state.files.map(f => ({
                ...f,
                isEntry: f.fileId === fileId && f.language === language
            })),
            entryPoints: newEntryPoints
        };
    }),

    syncWorkspace: (files, activeFileId, entryPoints) => set({
        files,
        activeFileId,
        entryPoints: new Map(entryPoints)
    }),
}));
