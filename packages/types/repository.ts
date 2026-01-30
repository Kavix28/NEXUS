/**
 * Repository Interface Definitions
 * 
 * Phase 5B: Database abstraction layer
 * Storage-agnostic interfaces for workspace, team, and audit persistence.
 */

import type {
    PersistedWorkspace,
    WorkspaceVersion,
    PersistedTeam,
    PersistedTeamMember,
    PersistedAuditEntry,
} from './persistence';
import type { Role } from './team';
import type { AuditAction } from './audit';

/**
 * Workspace Repository
 * 
 * Handles persistence of workspace snapshots and versions.
 */
export interface WorkspaceRepository {
    // Create & Update
    save(workspace: PersistedWorkspace): Promise<void>;
    update(workspace: PersistedWorkspace): Promise<void>;

    // Read
    findById(workspaceId: string): Promise<PersistedWorkspace | null>;
    findByTeam(teamId: string): Promise<PersistedWorkspace[]>;
    findAll(limit?: number, offset?: number): Promise<PersistedWorkspace[]>;
    findByCreator(userId: string): Promise<PersistedWorkspace[]>;

    // Delete
    delete(workspaceId: string): Promise<void>;

    // Versioning
    saveVersion(version: WorkspaceVersion): Promise<void>;
    getVersions(workspaceId: string, limit?: number): Promise<WorkspaceVersion[]>;
    getVersion(versionId: string): Promise<WorkspaceVersion | null>;
    deleteOldVersions(workspaceId: string, keepCount: number): Promise<number>; // Returns deleted count

    // Utilities
    exists(workspaceId: string): Promise<boolean>;
    count(): Promise<number>;
}

/**
 * Team Repository
 * 
 * Handles persistence of teams and member roles.
 */
export interface TeamRepository {
    // Create & Update
    save(team: PersistedTeam): Promise<void>;
    update(team: PersistedTeam): Promise<void>;

    // Read
    findById(teamId: string): Promise<PersistedTeam | null>;
    findByMember(userId: string): Promise<PersistedTeam[]>;
    findAll(limit?: number, offset?: number): Promise<PersistedTeam[]>;
    findByCreator(userId: string): Promise<PersistedTeam[]>;

    // Member Management
    updateMemberRole(teamId: string, userId: string, newRole: Role): Promise<void>;
    addMember(teamId: string, member: PersistedTeamMember): Promise<void>;
    removeMember(teamId: string, userId: string): Promise<void>;
    getMember(teamId: string, userId: string): Promise<PersistedTeamMember | null>;

    // Delete
    delete(teamId: string): Promise<void>;

    // Utilities
    exists(teamId: string): Promise<boolean>;
    count(): Promise<number>;
}

/**
 * Audit Repository
 * 
 * Append-only log of all workspace actions.
 */
export interface AuditRepository {
    // Append (no update/delete)
    append(entry: PersistedAuditEntry): Promise<void>;
    appendBatch(entries: PersistedAuditEntry[]): Promise<void>;

    // Query
    findByWorkspace(workspaceId: string, limit?: number, offset?: number): Promise<PersistedAuditEntry[]>;
    findByActor(actorId: string, limit?: number): Promise<PersistedAuditEntry[]>;
    findByAction(workspaceId: string, action: AuditAction, limit?: number): Promise<PersistedAuditEntry[]>;
    findByTimeRange(
        workspaceId: string,
        startTime: number,
        endTime: number,
        limit?: number
    ): Promise<PersistedAuditEntry[]>;
    findRecent(workspaceId: string, limit?: number): Promise<PersistedAuditEntry[]>;

    // Statistics
    count(workspaceId: string): Promise<number>;
    countByAction(workspaceId: string): Promise<Record<AuditAction, number>>;
    countByActor(workspaceId: string): Promise<Record<string, number>>;

    // Cleanup
    deleteByWorkspace(workspaceId: string): Promise<void>; // Only for workspace deletion
    deleteOlderThan(timestamp: number): Promise<number>; // Returns deleted count
}

/**
 * Repository Factory
 * 
 * Creates repository instances based on storage engine configuration.
 */
export interface RepositoryFactory {
    createWorkspaceRepository(): WorkspaceRepository;
    createTeamRepository(): TeamRepository;
    createAuditRepository(): AuditRepository;

    // Lifecycle
    initialize(): Promise<void>;
    close(): Promise<void>;

    // Health check
    isHealthy(): Promise<boolean>;
}

/**
 * Storage Engine Configuration
 */
export interface StorageConfig {
    engine: 'memory' | 'sqlite' | 'postgres';
    connectionString?: string;
    options?: Record<string, any>;
}

/**
 * Query Options
 */
export interface QueryOptions {
    limit?: number;
    offset?: number;
    orderBy?: 'asc' | 'desc';
    sortField?: string;
}

/**
 * Pagination Result
 */
export interface PaginatedResult<T> {
    items: T[];
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
}
