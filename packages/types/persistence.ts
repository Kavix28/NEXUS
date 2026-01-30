/**
 * Persistence Type Definitions
 * 
 * Phase 5B: Persistence, History, and Recovery
 * Types for durable storage of workspaces, teams, and audit logs.
 */

import type { FileNode, Workspace } from './workspace';
import type { Role } from './team';
import type { AuditAction } from './audit';

/**
 * Persisted workspace snapshot
 */
export interface PersistedWorkspace {
    workspaceId: string;
    teamId?: string;
    createdBy: string;
    createdAt: number;
    lastSavedAt: number;
    version: number; // Optimistic concurrency control
    snapshot: WorkspaceSnapshot;
}

/**
 * Serializable workspace state
 */
export interface WorkspaceSnapshot {
    files: FileNode[]; // Serialized from Map
    activeFileId: string | null;
    languageSet: string[]; // Serialized from Set
    entryPoints: [string, string][]; // Serialized from Map [language, fileId]
    lastModifiedAt: number;
}

/**
 * Workspace version (snapshot in time)
 */
export interface WorkspaceVersion {
    versionId: string;
    workspaceId: string;
    createdAt: number;
    createdBy: string;
    summary: string; // User-provided or auto-generated description
    snapshot: WorkspaceSnapshot;
}

/**
 * Persisted team
 */
export interface PersistedTeam {
    teamId: string;
    name: string;
    createdBy: string;
    createdAt: number;
    lastModifiedAt: number;
    members: PersistedTeamMember[];
}

/**
 * Persisted team member
 */
export interface PersistedTeamMember {
    userId: string;
    username: string;
    role: Role;
    joinedAt: number;
}

/**
 * Persisted audit entry (append-only)
 */
export interface PersistedAuditEntry {
    id: string;
    workspaceId: string;
    timestamp: number;
    actorId: string;
    actorName: string;
    action: AuditAction;
    targetType: 'file' | 'execution' | 'ai' | 'team' | 'workspace';
    targetId?: string;
    summary: string; // Human-readable summary
    metadata: Record<string, any>;
}

/**
 * Save reason (for logging and debugging)
 */
export enum SaveReason {
    FILE_CREATED = 'file_created',
    FILE_DELETED = 'file_deleted',
    FILE_RENAMED = 'file_renamed',
    FILE_EDITED = 'code_edited',
    FILE_SWITCHED = 'file_switched',
    EXECUTION = 'execution',
    USER_LEFT = 'user_left',
    MANUAL_SAVE = 'manual_save',
    AUTO_SAVE = 'auto_save',
    RESTORED = 'restored',
}

/**
 * Save status
 */
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'offline';

/**
 * Save result
 */
export interface SaveResult {
    success: boolean;
    workspaceId: string;
    version?: number;
    timestamp?: number;
    error?: string;
}

/**
 * Restore result
 */
export interface RestoreResult {
    success: boolean;
    workspaceId: string;
    versionId: string;
    timestamp: number;
    error?: string;
}

/**
 * Serialization helpers
 */
export function serializeWorkspace(workspace: Workspace): WorkspaceSnapshot {
    return {
        files: Array.from(workspace.files.values()),
        activeFileId: workspace.activeFileId,
        languageSet: Array.from(workspace.languageSet),
        entryPoints: Array.from(workspace.entryPoints.entries()),
        lastModifiedAt: workspace.lastModifiedAt,
    };
}

export function deserializeWorkspace(snapshot: WorkspaceSnapshot): Workspace {
    return {
        workspaceId: '', // Will be set by caller
        files: new Map(snapshot.files.map(f => [f.fileId, f])),
        activeFileId: snapshot.activeFileId,
        languageSet: new Set(snapshot.languageSet),
        entryPoints: new Map(snapshot.entryPoints),
        lastModifiedAt: snapshot.lastModifiedAt,
    };
}

/**
 * Validation helpers
 */
export function isValidSnapshot(snapshot: any): snapshot is WorkspaceSnapshot {
    return (
        snapshot &&
        Array.isArray(snapshot.files) &&
        Array.isArray(snapshot.languageSet) &&
        Array.isArray(snapshot.entryPoints) &&
        typeof snapshot.lastModifiedAt === 'number'
    );
}
