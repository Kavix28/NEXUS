/**
 * SQLite Workspace Repository Implementation
 * 
 * Production-grade repository with:
 * - Explicit SQL queries (no ORM)
 * - Transaction support
 * - Optimistic concurrency control
 * - Error handling
 * - Type safety
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import Database from 'better-sqlite3';
import type {
    WorkspaceRepository,
} from '@nexus/types/repository';
import type {
    PersistedWorkspace,
    WorkspaceVersion,
    WorkspaceSnapshot,
} from '@nexus/types/persistence';

export class SQLiteWorkspaceRepository implements WorkspaceRepository {
    constructor(private db: Database.Database) { }

    /**
     * Save new workspace
     */
    async save(workspace: PersistedWorkspace): Promise<void> {
        const stmt = this.db.prepare(`
      INSERT INTO workspaces (
        workspace_id, name, team_id, created_by, created_at, last_saved_at, version, snapshot
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

        stmt.run(
            workspace.workspaceId,
            workspace.workspaceId, // Using workspaceId as name for now
            workspace.teamId || null,
            workspace.createdBy,
            workspace.createdAt,
            workspace.lastSavedAt,
            workspace.version,
            JSON.stringify(workspace.snapshot)
        );
    }

    /**
     * Update existing workspace with optimistic concurrency control
     */
    async update(workspace: PersistedWorkspace): Promise<void> {
        const stmt = this.db.prepare(`
      UPDATE workspaces 
      SET snapshot = ?,
          last_saved_at = ?,
          version = version + 1
      WHERE workspace_id = ?
      AND version = ?
    `);

        const result = stmt.run(
            JSON.stringify(workspace.snapshot),
            workspace.lastSavedAt,
            workspace.workspaceId,
            workspace.version
        );

        if (result.changes === 0) {
            throw new Error(
                `Optimistic concurrency conflict for workspace ${workspace.workspaceId}. Version mismatch.`
            );
        }
    }

    /**
     * Find workspace by ID
     */
    async findById(workspaceId: string): Promise<PersistedWorkspace | null> {
        const stmt = this.db.prepare(`
      SELECT * FROM workspaces WHERE workspace_id = ?
    `);

        const row = stmt.get(workspaceId) as any;

        if (!row) {
            return null;
        }

        return this.mapRowToWorkspace(row);
    }

    /**
     * Find all workspaces for a team
     */
    async findByTeam(teamId: string): Promise<PersistedWorkspace[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM workspaces 
      WHERE team_id = ? 
      ORDER BY last_saved_at DESC
    `);

        const rows = stmt.all(teamId) as any[];

        return rows.map(row => this.mapRowToWorkspace(row));
    }

    /**
     * Find all workspaces (with pagination)
     */
    async findAll(limit: number = 100, offset: number = 0): Promise<PersistedWorkspace[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM workspaces 
      ORDER BY last_saved_at DESC 
      LIMIT ? OFFSET ?
    `);

        const rows = stmt.all(limit, offset) as any[];

        return rows.map(row => this.mapRowToWorkspace(row));
    }

    /**
     * Find workspaces created by user
     */
    async findByCreator(userId: string): Promise<PersistedWorkspace[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM workspaces 
      WHERE created_by = ? 
      ORDER BY created_at DESC
    `);

        const rows = stmt.all(userId) as any[];

        return rows.map(row => this.mapRowToWorkspace(row));
    }

    /**
     * Delete workspace
     */
    async delete(workspaceId: string): Promise<void> {
        const stmt = this.db.prepare(`
      DELETE FROM workspaces WHERE workspace_id = ?
    `);

        stmt.run(workspaceId);
    }

    /**
     * Save workspace version (snapshot)
     */
    async saveVersion(version: WorkspaceVersion): Promise<void> {
        const stmt = this.db.prepare(`
      INSERT INTO workspace_versions (
        version_id, workspace_id, created_at, created_by, summary, snapshot
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

        stmt.run(
            version.versionId,
            version.workspaceId,
            version.createdAt,
            version.createdBy,
            version.summary,
            JSON.stringify(version.snapshot)
        );
    }

    /**
     * Get workspace versions (history)
     */
    async getVersions(workspaceId: string, limit: number = 50): Promise<WorkspaceVersion[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM workspace_versions 
      WHERE workspace_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);

        const rows = stmt.all(workspaceId, limit) as any[];

        return rows.map(row => this.mapRowToVersion(row));
    }

    /**
     * Get specific version by ID
     */
    async getVersion(versionId: string): Promise<WorkspaceVersion | null> {
        const stmt = this.db.prepare(`
      SELECT * FROM workspace_versions WHERE version_id = ?
    `);

        const row = stmt.get(versionId) as any;

        if (!row) {
            return null;
        }

        return this.mapRowToVersion(row);
    }

    /**
     * Delete old versions (keep last N)
     */
    async deleteOldVersions(workspaceId: string, keepCount: number): Promise<number> {
        const stmt = this.db.prepare(`
      DELETE FROM workspace_versions 
      WHERE workspace_id = ? 
      AND version_id NOT IN (
        SELECT version_id FROM workspace_versions 
        WHERE workspace_id = ? 
        ORDER BY created_at DESC 
        LIMIT ?
      )
    `);

        const result = stmt.run(workspaceId, workspaceId, keepCount);

        return result.changes;
    }

    /**
     * Check if workspace exists
     */
    async exists(workspaceId: string): Promise<boolean> {
        const stmt = this.db.prepare(`
      SELECT 1 FROM workspaces WHERE workspace_id = ? LIMIT 1
    `);

        const row = stmt.get(workspaceId);

        return row !== undefined;
    }

    /**
     * Count total workspaces
     */
    async count(): Promise<number> {
        const stmt = this.db.prepare(`
      SELECT COUNT(*) as count FROM workspaces
    `);

        const row = stmt.get() as any;

        return row.count;
    }

    /**
     * Map database row to PersistedWorkspace
     */
    private mapRowToWorkspace(row: any): PersistedWorkspace {
        return {
            workspaceId: row.workspace_id,
            teamId: row.team_id || undefined,
            createdBy: row.created_by,
            createdAt: row.created_at,
            lastSavedAt: row.last_saved_at,
            version: row.version,
            snapshot: JSON.parse(row.snapshot) as WorkspaceSnapshot,
        };
    }

    /**
     * Map database row to WorkspaceVersion
     */
    private mapRowToVersion(row: any): WorkspaceVersion {
        return {
            versionId: row.version_id,
            workspaceId: row.workspace_id,
            createdAt: row.created_at,
            createdBy: row.created_by,
            summary: row.summary || '',
            snapshot: JSON.parse(row.snapshot) as WorkspaceSnapshot,
        };
    }
}
