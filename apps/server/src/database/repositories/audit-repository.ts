/**
 * SQLite Audit Repository Implementation
 * 
 * Append-only audit log for compliance and debugging.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import Database from 'better-sqlite3';
import type { AuditRepository } from '@nexus/types/repository';
import type { PersistedAuditEntry } from '@nexus/types/persistence';
import type { AuditAction } from '@nexus/types/audit';

export class SQLiteAuditRepository implements AuditRepository {
    constructor(private db: Database.Database) { }

    /**
     * Append single audit entry
     */
    async append(entry: PersistedAuditEntry): Promise<void> {
        const stmt = this.db.prepare(`
      INSERT INTO audit_logs (
        id, workspace_id, timestamp, actor_id, actor_name, 
        action, target_type, target_id, summary, metadata
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

        stmt.run(
            entry.id,
            entry.workspaceId,
            entry.timestamp,
            entry.actorId,
            entry.actorName,
            entry.action,
            entry.targetType,
            entry.targetId || null,
            entry.summary,
            JSON.stringify(entry.metadata)
        );
    }

    /**
     * Append multiple audit entries (batch)
     */
    async appendBatch(entries: PersistedAuditEntry[]): Promise<void> {
        const transaction = this.db.transaction((entries: PersistedAuditEntry[]) => {
            const stmt = this.db.prepare(`
        INSERT INTO audit_logs (
          id, workspace_id, timestamp, actor_id, actor_name, 
          action, target_type, target_id, summary, metadata
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

            for (const entry of entries) {
                stmt.run(
                    entry.id,
                    entry.workspaceId,
                    entry.timestamp,
                    entry.actorId,
                    entry.actorName,
                    entry.action,
                    entry.targetType,
                    entry.targetId || null,
                    entry.summary,
                    JSON.stringify(entry.metadata)
                );
            }
        });

        transaction(entries);
    }

    /**
     * Find audit logs by workspace
     */
    async findByWorkspace(
        workspaceId: string,
        limit: number = 100,
        offset: number = 0
    ): Promise<PersistedAuditEntry[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM audit_logs 
      WHERE workspace_id = ? 
      ORDER BY timestamp DESC 
      LIMIT ? OFFSET ?
    `);

        const rows = stmt.all(workspaceId, limit, offset) as any[];

        return rows.map(row => this.mapRowToAuditEntry(row));
    }

    /**
     * Find audit logs by actor (user)
     */
    async findByActor(userId: string, limit: number = 100): Promise<PersistedAuditEntry[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM audit_logs 
      WHERE actor_id = ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);

        const rows = stmt.all(userId, limit) as any[];

        return rows.map(row => this.mapRowToAuditEntry(row));
    }

    /**
     * Find audit logs by action type
     */
    async findByAction(
        workspaceId: string,
        action: AuditAction,
        limit: number = 100
    ): Promise<PersistedAuditEntry[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM audit_logs 
      WHERE workspace_id = ? AND action = ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);

        const rows = stmt.all(workspaceId, action, limit) as any[];

        return rows.map(row => this.mapRowToAuditEntry(row));
    }

    /**
     * Find audit logs within time range
     */
    async findByTimeRange(
        workspaceId: string,
        startTime: number,
        end Time: number,
        limit: number = 100
    ): Promise<PersistedAuditEntry[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM audit_logs 
      WHERE workspace_id = ? 
      AND timestamp >= ? 
      AND timestamp <= ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);

        const rows = stmt.all(workspaceId, startTime, endTime, limit) as any[];

        return rows.map(row => this.mapRowToAuditEntry(row));
    }

    /**
     * Find recent audit logs
     */
    async findRecent(workspaceId: string, limit: number = 50): Promise<PersistedAuditEntry[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM audit_logs 
      WHERE workspace_id = ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);

        const rows = stmt.all(workspaceId, limit) as any[];

        return rows.map(row => this.mapRowToAuditEntry(row));
    }

    /**
     * Count audit logs for workspace
     */
    async count(workspaceId: string): Promise<number> {
        const stmt = this.db.prepare(`
      SELECT COUNT(*) as count FROM audit_logs WHERE workspace_id = ?
    `);

        const row = stmt.get(workspaceId) as any;

        return row.count;
    }

    /**
     * Count audit logs by action type
     */
    async countByAction(workspaceId: string): Promise<Record<AuditAction, number>> {
        const stmt = this.db.prepare(`
      SELECT action, COUNT(*) as count 
      FROM audit_logs 
      WHERE workspace_id = ? 
      GROUP BY action
    `);

        const rows = stmt.all(workspaceId) as any[];

        const result: Record<string, number> = {};
        for (const row of rows) {
            result[row.action] = row.count;
        }

        return result as Record<AuditAction, number>;
    }

    /**
     * Count audit logs by actor
     */
    async countByActor(workspaceId: string): Promise<Record<string, number>> {
        const stmt = this.db.prepare(`
      SELECT actor_id, COUNT(*) as count 
      FROM audit_logs 
      WHERE workspace_id = ? 
      GROUP BY actor_id
    `);

        const rows = stmt.all(workspaceId) as any[];

        const result: Record<string, number> = {};
        for (const row of rows) {
            result[row.actor_id] = row.count;
        }

        return result;
    }

    /**
     * Delete audit logs for workspace (only on workspace deletion)
     */
    async deleteByWorkspace(workspaceId: string): Promise<void> {
        const stmt = this.db.prepare(`
      DELETE FROM audit_logs WHERE workspace_id = ?
    `);

        stmt.run(workspaceId);
    }

    /**
     * Delete audit logs older than timestamp (for GDPR/cleanup)
     */
    async deleteOlderThan(timestamp: number): Promise<number> {
        const stmt = this.db.prepare(`
      DELETE FROM audit_logs WHERE timestamp < ?
    `);

        const result = stmt.run(timestamp);

        return result.changes;
    }

    /**
     * Map database row to PersistedAuditEntry
     */
    private mapRowToAuditEntry(row: any): PersistedAuditEntry {
        return {
            id: row.id,
            workspaceId: row.workspace_id,
            timestamp: row.timestamp,
            actorId: row.actor_id,
            actorName: row.actor_name,
            action: row.action as AuditAction,
            targetType: row.target_type,
            targetId: row.target_id || undefined,
            summary: row.summary,
            metadata: JSON.parse(row.metadata),
        };
    }
}
