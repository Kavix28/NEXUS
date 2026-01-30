/**
 * Nexus Multi-file Workspace Types (Phase 3)
 * 
 * Complete workspace model with entry point tracking, language detection,
 * and deterministic file management.
 */

/**
 * Enhanced file node with metadata and entry point tracking
 */
export interface FileNode {
    fileId: string;
    name: string;
    path: string; // folder path within workspace (e.g., "/", "/src/")
    language: string;
    content: string;
    isEntry: boolean; // Is this marked as an entry point?
    createdAt: number;
    modifiedAt: number;
}

/**
 * Legacy interface for backward compatibility
 * @deprecated Use FileNode instead
 */
export interface NexusFile {
    id: string;
    name: string;
    language: string;
    content: string;
    isOpen?: boolean;
    isMain?: boolean;
}

/**
 * Workspace folder structure (for future hierarchical file system)
 */
export interface WorkspaceFolder {
    id: string;
    name: string;
    files: FileNode[];
    folders: WorkspaceFolder[];
}

/**
 * Complete workspace model (server-authoritative)
 */
export interface Workspace {
    workspaceId: string; // room-scoped
    files: Map<string, FileNode>;
    activeFileId: string | null;
    languageSet: Set<string>; // All languages used in workspace
    entryPoints: Map<string, string>; // language → fileId
    lastModifiedAt: number;
}

/**
 * Serializable workspace state for client synchronization
 */
export interface WorkspaceState {
    activeFileId: string | null;
    files: FileNode[];
    entryPoints: [string, string][]; // Serialized map: [language, fileId][]
}

/**
 * Workspace sync payload
 */
export interface WorkspaceSyncPayload {
    files: FileNode[];
    activeFileId: string | null;
    entryPoints: [string, string][];
}

/**
 * File operation request types
 */
export interface CreateFileRequest {
    name: string;
    language: string;
    path?: string;
    content?: string;
}

export interface RenameFileRequest {
    fileId: string;
    newName: string;
}

export interface DeleteFileRequest {
    fileId: string;
}

export interface SetEntryPointRequest {
    fileId: string;
    language: string;
}

export interface SelectFileRequest {
    fileId: string;
}

export interface UpdateFileContentRequest {
    fileId: string;
    content: string;
}
