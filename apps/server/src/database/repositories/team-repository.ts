/**
 * SQLite Team Repository Implementation
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import Database from 'better-sqlite3';
import type { TeamRepository } from '@nexus/types/repository';
import type { PersistedTeam, PersistedTeamMember } from '@nexus/types/persistence';
import type { Role } from '@nexus/types/team';

export class SQLiteTeamRepository implements TeamRepository {
    constructor(private db: Database.Database) { }

    /**
     * Save new team
     */
    async save(team: PersistedTeam): Promise<void> {
        // Use transaction to insert team and members atomically
        const transaction = this.db.transaction(() => {
            // Insert team
            const teamStmt = this.db.prepare(`
        INSERT INTO teams (team_id, name, created_by, created_at, last_modified_at)
        VALUES (?, ?, ?, ?, ?)
      `);

            teamStmt.run(
                team.teamId,
                team.name,
                team.createdBy,
                team.createdAt,
                team.lastModifiedAt
            );

            // Insert members
            const memberStmt = this.db.prepare(`
        INSERT INTO team_members (team_id, user_id, username, role, joined_at)
        VALUES (?, ?, ?, ?, ?)
      `);

            for (const member of team.members) {
                memberStmt.run(
                    team.teamId,
                    member.userId,
                    member.username,
                    member.role,
                    member.joinedAt
                );
            }
        });

        transaction();
    }

    /**
     * Update team
     */
    async update(team: PersistedTeam): Promise<void> {
        const stmt = this.db.prepare(`
      UPDATE teams 
      SET name = ?, last_modified_at = ? 
      WHERE team_id = ?
    `);

        stmt.run(team.name, team.lastModifiedAt, team.teamId);
    }

    /**
     * Find team by ID
     */
    async findById(teamId: string): Promise<PersistedTeam | null> {
        const teamStmt = this.db.prepare(`
      SELECT * FROM teams WHERE team_id = ?
    `);

        const teamRow = teamStmt.get(teamId) as any;

        if (!teamRow) {
            return null;
        }

        const membersStmt = this.db.prepare(`
      SELECT * FROM team_members WHERE team_id = ?
    `);

        const memberRows = membersStmt.all(teamId) as any[];

        return {
            teamId: teamRow.team_id,
            name: teamRow.name,
            createdBy: teamRow.created_by,
            createdAt: teamRow.created_at,
            lastModifiedAt: teamRow.last_modified_at,
            members: memberRows.map(row => this.mapRowToMember(row)),
        };
    }

    /**
     * Find teams where user is a member
     */
    async findByMember(userId: string): Promise<PersistedTeam[]> {
        const stmt = this.db.prepare(`
      SELECT DISTINCT t.* 
      FROM teams t
      JOIN team_members tm ON t.team_id = tm.team_id
      WHERE tm.user_id = ?
      ORDER BY t.created_at DESC
    `);

        const teamRows = stmt.all(userId) as any[];

        // Load members for each team
        const teams: PersistedTeam[] = [];
        for (const teamRow of teamRows) {
            const team = await this.findById(teamRow.team_id);
            if (team) {
                teams.push(team);
            }
        }

        return teams;
    }

    /**
     * Find all teams (with pagination)
     */
    async findAll(limit: number = 100, offset: number = 0): Promise<PersistedTeam[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM teams 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `);

        const teamRows = stmt.all(limit, offset) as any[];

        const teams: PersistedTeam[] = [];
        for (const teamRow of teamRows) {
            const team = await this.findById(teamRow.team_id);
            if (team) {
                teams.push(team);
            }
        }

        return teams;
    }

    /**
     * Find teams created by user
     */
    async findByCreator(userId: string): Promise<PersistedTeam[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM teams 
      WHERE created_by = ? 
      ORDER BY created_at DESC
    `);

        const teamRows = stmt.all(userId) as any[];

        const teams: PersistedTeam[] = [];
        for (const teamRow of teamRows) {
            const team = await this.findById(teamRow.team_id);
            if (team) {
                teams.push(team);
            }
        }

        return teams;
    }

    /**
     * Update member role
     */
    async updateMemberRole(teamId: string, userId: string, newRole: Role): Promise<void> {
        const stmt = this.db.prepare(`
      UPDATE team_members 
      SET role = ? 
      WHERE team_id = ? AND user_id = ?
    `);

        const result = stmt.run(newRole, teamId, userId);

        if (result.changes === 0) {
            throw new Error(`Member ${userId} not found in team ${teamId}`);
        }
    }

    /**
     * Add team member
     */
    async addMember(teamId: string, member: PersistedTeamMember): Promise<void> {
        const stmt = this.db.prepare(`
      INSERT INTO team_members (team_id, user_id, username, role, joined_at)
      VALUES (?, ?, ?, ?, ?)
    `);

        stmt.run(
            teamId,
            member.userId,
            member.username,
            member.role,
            member.joinedAt
        );
    }

    /**
     * Remove team member
     */
    async removeMember(teamId: string, userId: string): Promise<void> {
        const stmt = this.db.prepare(`
      DELETE FROM team_members 
      WHERE team_id = ? AND user_id = ?
    `);

        const result = stmt.run(teamId, userId);

        if (result.changes === 0) {
            throw new Error(`Member ${userId} not found in team ${teamId}`);
        }
    }

    /**
     * Get team member
     */
    async getMember(teamId: string, userId: string): Promise<PersistedTeamMember | null> {
        const stmt = this.db.prepare(`
      SELECT * FROM team_members 
      WHERE team_id = ? AND user_id = ?
    `);

        const row = stmt.get(teamId, userId) as any;

        if (!row) {
            return null;
        }

        return this.mapRowToMember(row);
    }

    /**
     * Delete team
     */
    async delete(teamId: string): Promise<void> {
        const stmt = this.db.prepare(`
      DELETE FROM teams WHERE team_id = ?
    `);

        stmt.run(teamId);
    }

    /**
     * Check if team exists
     */
    async exists(teamId: string): Promise<boolean> {
        const stmt = this.db.prepare(`
      SELECT 1 FROM teams WHERE team_id = ? LIMIT 1
    `);

        const row = stmt.get(teamId);

        return row !== undefined;
    }

    /**
     * Count total teams
     */
    async count(): Promise<number> {
        const stmt = this.db.prepare(`
      SELECT COUNT(*) as count FROM teams
    `);

        const row = stmt.get() as any;

        return row.count;
    }

    /**
     * Get all team members
     */
    async getMembers(teamId: string): Promise<PersistedTeamMember[]> {
        const stmt = this.db.prepare(`
      SELECT * FROM team_members 
      WHERE team_id = ? 
      ORDER BY joined_at ASC
    `);

        const rows = stmt.all(teamId) as any[];

        return rows.map(row => this.mapRowToMember(row));
    }

    /**
     * Map database row to PersistedTeamMember
     */
    private mapRowToMember(row: any): PersistedTeamMember {
        return {
            userId: row.user_id,
            username: row.username,
            role: row.role as Role,
            joinedAt: row.joined_at,
        };
    }
}
