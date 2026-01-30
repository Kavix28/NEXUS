/**
 * SQLite Database Schema
 * 
 * Production-grade schema with:
 * - Proper indexes
 * - Foreign key constraints
 * - Audit trail
 * - Version tracking
 * - Data integrity
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

export const SCHEMA_VERSION = 1;

/**
 * Create all tables
 */
export const CREATE_TABLES_SQL = `
-- Workspaces table
CREATE TABLE IF NOT EXISTS workspaces (
    workspace_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    team_id TEXT,
    created_by TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    last_saved_at INTEGER NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    snapshot TEXT NOT NULL, -- JSON WorkspaceSnapshot
    FOREIGN KEY (team_id) REFERENCES teams(team_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_workspaces_team_id ON workspaces(team_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_created_by ON workspaces(created_by);
CREATE INDEX IF NOT EXISTS idx_workspaces_last_saved_at ON workspaces(last_saved_at);

-- Workspace versions table (for history/rollback)
CREATE TABLE IF NOT EXISTS workspace_versions (
    version_id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    created_by TEXT NOT NULL,
    summary TEXT,
    snapshot TEXT NOT NULL, -- JSON WorkspaceSnapshot
    FOREIGN KEY (workspace_id) REFERENCES workspaces(workspace_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_workspace_versions_workspace_id ON workspace_versions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_versions_created_at ON workspace_versions(created_at);

-- Teams table
CREATE TABLE IF NOT EXISTS teams (
    team_id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    created_by TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    last_modified_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teams_created_by ON teams(created_by);
CREATE INDEX IF NOT EXISTS idx_teams_name ON teams(name);

-- Team members table
CREATE TABLE IF NOT EXISTS team_members (
    team_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('owner', 'admin', 'member', 'viewer')),
    joined_at INTEGER NOT NULL,
    PRIMARY KEY (team_id, user_id),
    FOREIGN KEY (team_id) REFERENCES teams(team_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_role ON team_members(role);

-- Audit logs table (append-only)
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    actor_id TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL CHECK(target_type IN ('file', 'execution', 'ai', 'team', 'workspace')),
    target_id TEXT,
    summary TEXT NOT NULL,
    metadata TEXT NOT NULL, -- JSON
    FOREIGN KEY (workspace_id) REFERENCES workspaces(workspace_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_workspace_id ON audit_logs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_id ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target ON audit_logs(target_type, target_id);

-- Schema version tracking
CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY,
    applied_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO schema_version (version, applied_at) 
VALUES (${SCHEMA_VERSION}, ${Date.now()});
`;

/**
 * Migration scripts (for future schema changes)
 */
export const MIGRATIONS: Record<number, string> = {
    // Future migrations will be added here
    // Example:
    // 2: `ALTER TABLE workspaces ADD COLUMN description TEXT;`,
};

/**
 * Sample data for testing (DO NOT USE IN PRODUCTION)
 */
export const SEED_DATA_SQL = `
-- Sample team
INSERT OR IGNORE INTO teams (team_id, name, created_by, created_at, last_modified_at)
VALUES ('team-default', 'Default Team', 'user-system', ${Date.now()}, ${Date.now()});

-- Sample team member
INSERT OR IGNORE INTO team_members (team_id, user_id, username, role, joined_at)
VALUES ('team-default', 'user-anonymous', 'Anonymous', 'owner', ${Date.now()});
`;

/**
 * Database cleanup queries
 */
export const CLEANUP_QUERIES = {
    /**
     * Delete old workspace versions (keep last N)
     */
    deleteOldVersions: `
    DELETE FROM workspace_versions 
    WHERE workspace_id = ? 
    AND version_id NOT IN (
      SELECT version_id FROM workspace_versions 
      WHERE workspace_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    )
  `,

    /**
     * Delete audit logs older than timestamp
     */
    deleteOldAuditLogs: `
    DELETE FROM audit_logs 
    WHERE timestamp < ?
  `,

    /**
     * Delete workspace and all related data (cascade)
     */
    deleteWorkspace: `
    DELETE FROM workspaces 
    WHERE workspace_id = ?
  `,
};

/**
 * Common queries
 */
export const COMMON_QUERIES = {
    /**
     * Check if workspace exists
     */
    workspaceExists: `
    SELECT 1 FROM workspaces WHERE workspace_id = ? LIMIT 1
  `,

    /**
     * Get workspace with latest version
     */
    getWorkspace: `
    SELECT * FROM workspaces WHERE workspace_id = ?
  `,

    /**
     * Get all workspaces for a team
     */
    getWorkspacesByTeam: `
    SELECT * FROM workspaces 
    WHERE team_id = ? 
    ORDER BY last_saved_at DESC
  `,

    /**
     * Update workspace version (optimistic concurrency)
     */
    updateWorkspace: `
    UPDATE workspaces 
    SET snapshot = ?, 
        last_saved_at = ?, 
        version = version + 1 
    WHERE workspace_id = ? 
    AND version = ?
  `,

    /**
     * Get recent audit logs
     */
    getRecentAuditLogs: `
    SELECT * FROM audit_logs 
    WHERE workspace_id = ? 
    ORDER BY timestamp DESC 
    LIMIT ?
  `,

    /**
     * Count audit logs by action
     */
    countAuditLogsByAction: `
    SELECT action, COUNT(*) as count 
    FROM audit_logs 
    WHERE workspace_id = ? 
    GROUP BY action
  `,

    /**
     * Get team members
     */
    getTeamMembers: `
    SELECT * FROM team_members 
    WHERE team_id = ? 
    ORDER BY joined_at ASC
  `,
};
