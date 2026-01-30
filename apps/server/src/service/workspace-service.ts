/**
 * Nexus Workspace Service
 * 
 * Server-authoritative workspace management.
 * Handles all file operations, entry point tracking, and workspace state synchronization.
 * 
 * Phase 3: Workspace-First Architecture
 */

import type { Server, Socket } from 'socket.io';
import type {
    Workspace,
    FileNode,
    WorkspaceSyncPayload,
    CreateFileRequest,
    RenameFileRequest,
    DeleteFileRequest,
    SetEntryPointRequest
} from '@nexus/types/workspace';
import { WorkspaceServiceMsg } from '@nexus/types/message';
import { getLanguageByExtension } from '@/config/language-registry';

/**
 * In-memory workspace storage (Map for O(1) lookups)
 * Key: roomId (workspace ID)
 * Value: Workspace
 */
const workspaces = new Map<string, Workspace>();

/**
 * Socket ID to Room ID mapping
 */
const socketRooms = new Map<string, string>();

/**
 * Get the room ID for a given socket
 */
export function getUserRoom(socket: Socket): string | null {
    return socketRooms.get(socket.id) || null;
}

/**
 * Register a socket's room association
 */
export function registerSocketRoom(socketId: string, roomId: string): void {
    socketRooms.set(socketId, roomId);
}

/**
 * Unregister a socket's room association
 */
export function unregisterSocketRoom(socketId: string): void {
    socketRooms.delete(socketId);
}

/**
 * Initialize or get workspace for a room
 * Creates default workspace if none exists
 */
export function initializeWorkspace(roomId: string): Workspace {
    let workspace = workspaces.get(roomId);

    if (!workspace) {
        // Create default workspace with single HTML file
        const defaultFile: FileNode = {
            fileId: 'default-file',
            name: 'index.html',
            path: '/',
            language: 'html',
            content: '',
            isEntry: true,
            createdAt: Date.now(),
            modifiedAt: Date.now(),
        };

        workspace = {
            workspaceId: roomId,
            files: new Map([[defaultFile.fileId, defaultFile]]),
            activeFileId: defaultFile.fileId,
            languageSet: new Set(['html']),
            entryPoints: new Map([['html', defaultFile.fileId]]),
            lastModifiedAt: Date.now(),
        };

        workspaces.set(roomId, workspace);
    }

    return workspace;
}

/**
 * Get workspace by room ID
 */
export function getWorkspace(roomId: string): Workspace | undefined {
    return workspaces.get(roomId);
}

/**
 * Check if workspace exists
 */
export function workspaceExists(roomId: string): boolean {
    return workspaces.has(roomId);
}

/**
 * Delete workspace (called when room is empty)
 */
export function deleteWorkspace(roomId: string): void {
    workspaces.delete(roomId);
}

/**
 * Serialize workspace for client transmission
 */
function serializeWorkspace(workspace: Workspace): WorkspaceSyncPayload {
    return {
        files: Array.from(workspace.files.values()),
        activeFileId: workspace.activeFileId,
        entryPoints: Array.from(workspace.entryPoints.entries()),
    };
}

/**
 * Sync full workspace to a client
 */
export function syncWorkspace(socket: Socket, io: Server): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = initializeWorkspace(roomId);
    const payload = serializeWorkspace(workspace);

    io.to(socket.id).emit(WorkspaceServiceMsg.SYNC_WORKSPACE, payload);
}

/**
 * Create a new file in the workspace
 */
export function createFile(socket: Socket, io: Server, request: CreateFileRequest): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = initializeWorkspace(roomId);

    // Generate unique file ID
    const fileId = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Detect language from filename
    const language = request.language || getLanguageByExtension(request.name);

    // Create new file node
    const newFile: FileNode = {
        fileId,
        name: request.name,
        path: request.path || '/',
        language,
        content: request.content || '',
        isEntry: false, // Not entry by default
        createdAt: Date.now(),
        modifiedAt: Date.now(),
    };

    // Add to workspace
    workspace.files.set(fileId, newFile);
    workspace.languageSet.add(language);
    workspace.lastModifiedAt = Date.now();

    // If this is the first file of this language, make it entry
    if (!workspace.entryPoints.has(language)) {
        newFile.isEntry = true;
        workspace.entryPoints.set(language, fileId);
    }

    // Broadcast to all clients in room
    io.to(roomId).emit(WorkspaceServiceMsg.CREATE_FILE, newFile);
}

/**
 * Rename a file in the workspace
 */
export function renameFile(socket: Socket, io: Server, request: RenameFileRequest): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = getWorkspace(roomId);
    if (!workspace) return;

    const file = workspace.files.get(request.fileId);
    if (!file) return;

    // Update file name
    const oldName = file.name;
    file.name = request.newName;
    file.modifiedAt = Date.now();
    workspace.lastModifiedAt = Date.now();

    // Check if language changed based on extension
    const newLanguage = getLanguageByExtension(request.newName);
    if (newLanguage !== file.language) {
        // Remove from old language set if it was the only file
        const oldLangFiles = Array.from(workspace.files.values()).filter(
            f => f.language === file.language && f.fileId !== file.fileId
        );
        if (oldLangFiles.length === 0) {
            workspace.languageSet.delete(file.language);
            workspace.entryPoints.delete(file.language);
        }

        // Add to new language
        file.language = newLanguage;
        workspace.languageSet.add(newLanguage);

        // Make it entry if first of its language
        if (!workspace.entryPoints.has(newLanguage)) {
            file.isEntry = true;
            workspace.entryPoints.set(newLanguage, file.fileId);
        }
    }

    // Broadcast rename
    io.to(roomId).emit(WorkspaceServiceMsg.RENAME_FILE, {
        fileId: request.fileId,
        newName: request.newName,
        oldName,
    });
}

/**
 * Delete a file from the workspace
 */
export function deleteFile(socket: Socket, io: Server, request: DeleteFileRequest): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = getWorkspace(roomId);
    if (!workspace) return;

    const file = workspace.files.get(request.fileId);
    if (!file) return;

    // Prevent deleting the last file
    if (workspace.files.size <= 1) {
        io.to(socket.id).emit('error', { message: 'Cannot delete the last file in workspace' });
        return;
    }

    // Remove file
    workspace.files.delete(request.fileId);
    workspace.lastModifiedAt = Date.now();

    // If this was entry point, reassign
    if (file.isEntry && workspace.entryPoints.get(file.language) === request.fileId) {
        workspace.entryPoints.delete(file.language);

        // Find another file of same language to be new entry
        const sameLanguageFile = Array.from(workspace.files.values()).find(
            f => f.language === file.language
        );

        if (sameLanguageFile) {
            sameLanguageFile.isEntry = true;
            workspace.entryPoints.set(file.language, sameLanguageFile.fileId);
        } else {
            // No more files of this language
            workspace.languageSet.delete(file.language);
        }
    }

    // If this was active file, switch to another
    if (workspace.activeFileId === request.fileId) {
        const firstFile = workspace.files.values().next().value;
        workspace.activeFileId = firstFile?.fileId || null;
    }

    // Broadcast deletion
    io.to(roomId).emit(WorkspaceServiceMsg.DELETE_FILE, {
        fileId: request.fileId,
        newActiveFileId: workspace.activeFileId,
    });
}

/**
 * Set a file as entry point for its language
 */
export function setEntryPoint(socket: Socket, io: Server, request: SetEntryPointRequest): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = getWorkspace(roomId);
    if (!workspace) return;

    const file = workspace.files.get(request.fileId);
    if (!file) return;

    // Get previous entry point for this language (if any)
    const previousEntryId = workspace.entryPoints.get(request.language);
    if (previousEntryId) {
        const previousEntry = workspace.files.get(previousEntryId);
        if (previousEntry) {
            previousEntry.isEntry = false;
        }
    }

    // Set new entry point
    file.isEntry = true;
    workspace.entryPoints.set(request.language, request.fileId);
    workspace.lastModifiedAt = Date.now();

    // Broadcast change
    io.to(roomId).emit(WorkspaceServiceMsg.SET_ENTRY_POINT, {
        fileId: request.fileId,
        language: request.language,
        previousEntryId,
    });
}

/**
 * Select (activate) a file
 */
export function selectFile(socket: Socket, io: Server, fileId: string): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = getWorkspace(roomId);
    if (!workspace) return;

    if (!workspace.files.has(fileId)) return;

    workspace.activeFileId = fileId;
    workspace.lastModifiedAt = Date.now();

    // Broadcast selection (excluding sender to avoid echo)
    socket.to(roomId).emit(WorkspaceServiceMsg.SELECT_FILE, { fileId });
}

/**
 * Update file content
 */
export function updateFileContent(socket: Socket, fileId: string, content: string): void {
    const roomId = getUserRoom(socket);
    if (!roomId) return;

    const workspace = getWorkspace(roomId);
    if (!workspace) return;

    const file = workspace.files.get(fileId);
    if (!file) return;

    file.content = content;
    file.modifiedAt = Date.now();
    workspace.lastModifiedAt = Date.now();

    // Note: Content sync is handled by code-service via UPDATE_CODE events
    // This method is for internal state tracking
}

/**
 * Get all files in workspace
 */
export function getFiles(roomId: string): FileNode[] {
    const workspace = getWorkspace(roomId);
    return workspace ? Array.from(workspace.files.values()) : [];
}

/**
 * Get specific file by ID
 */
export function getFile(roomId: string, fileId: string): FileNode | undefined {
    const workspace = getWorkspace(roomId);
    return workspace?.files.get(fileId);
}

/**
 * Get active file in workspace
 */
export function getActiveFile(roomId: string): FileNode | null {
    const workspace = getWorkspace(roomId);
    if (!workspace || !workspace.activeFileId) return null;

    return workspace.files.get(workspace.activeFileId) || null;
}

/**
 * Get entry point file for a language
 */
export function getEntryPointFile(roomId: string, language: string): FileNode | null {
    const workspace = getWorkspace(roomId);
    if (!workspace) return null;

    const entryFileId = workspace.entryPoints.get(language);
    if (!entryFileId) return null;

    return workspace.files.get(entryFileId) || null;
}
