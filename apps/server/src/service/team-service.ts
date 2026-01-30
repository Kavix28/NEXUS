/**
 * Nexus Team Service
 * 
 * Server-authoritative team management.
 * Handles team CRUD, member management, and role assignment.
 * 
 * Phase 5A: Teams, Roles, and Permissions
 */

import type { Server, Socket } from 'socket.io';
import type {
    Team,
    TeamMember,
    TeamSyncPayload,
    CreateTeamRequest,
    UpdateRoleRequest,
    RemoveMemberRequest,
    LeaveTeamRequest,
    Role,
    RoleUpdateNotification,
    MemberNotification,
} from '@nexus/types/team';
import { TeamServiceMsg } from '@nexus/types/message';

/**
 * In-memory team storage
 * Key: teamId
 * Value: Team
 */
const teams = new Map<string, Team>();

/**
 * Room to Team mapping
 * Key: roomId
 * Value: teamId
 */
const roomTeams = new Map<string, string>();

/**
 * Create a new team
 */
export function createTeam(
    socket: Socket,
    io: Server,
    request: CreateTeamRequest
): string {
    const teamId = `team-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const creatorId = socket.data.customId || socket.id;
    const creatorName = socket.data.username || 'Unknown';

    // Create team
    const team: Team = {
        teamId,
        name: request.name,
        members: new Map(),
        createdAt: Date.now(),
        createdBy: creatorId,
        lastModifiedAt: Date.now(),
    };

    // Add creator as owner
    team.members.set(creatorId, {
        userId: creatorId,
        username: creatorName,
        role: 'owner' as Role,
        joinedAt: Date.now(),
    });

    // Add initial members if provided
    if (request.initialMembers) {
        request.initialMembers.forEach((member) => {
            team.members.set(member.userId, {
                userId: member.userId,
                username: member.username,
                role: member.role,
                joinedAt: Date.now(),
            });
        });
    }

    // Store team
    teams.set(teamId, team);

    return teamId;
}

/**
 * Get team by ID
 */
export function getTeam(teamId: string): Team | undefined {
    return teams.get(teamId);
}

/**
 * Serialize team for client transmission
 */
function serializeTeam(team: Team): TeamSyncPayload {
    return {
        teamId: team.teamId,
        name: team.name,
        members: Array.from(team.members.values()),
        createdAt: team.createdAt,
        createdBy: team.createdBy,
    };
}

/**
 * Sync team to a client
 */
export function syncTeam(socket: Socket, teamId: string): void {
    const team = getTeam(teamId);
    if (!team) return;

    const payload = serializeTeam(team);
    socket.emit(TeamServiceMsg.TEAM_SYNCED, payload);
}

/**
 * Associate a room with a team
 */
export function associateRoomWithTeam(roomId: string, teamId: string): void {
    roomTeams.set(roomId, teamId);
}

/**
 * Get team for a room
 */
export function getTeamForRoom(roomId: string): Team | undefined {
    const teamId = roomTeams.get(roomId);
    return teamId ? getTeam(teamId) : undefined;
}

/**
 * Get user's role in a room
 */
export function getUserRole(userId: string, roomId: string): Role {
    const teamId = roomTeams.get(roomId);

    if (!teamId) {
        // Ad-hoc room: everyone is owner
        return 'owner' as Role;
    }

    const team = getTeam(teamId);
    if (!team) {
        // Fallback to owner if team not found
        return 'owner' as Role;
    }

    const member = team.members.get(userId);
    return member?.role || ('viewer' as Role); // Default to viewer if not a member
}

/**
 * Update a member's role
 */
export function updateMemberRole(
    socket: Socket,
    io: Server,
    request: UpdateRoleRequest
): void {
    const team = getTeam(request.teamId);
    if (!team) return;

    const requesterId = socket.data.customId || socket.id;
    const requester = team.members.get(requesterId);

    // Only owners can change roles
    if (!requester || requester.role !== 'owner') {
        socket.emit(TeamServiceMsg.PERMISSION_DENIED, {
            action: 'update_role',
            message: 'Only owners can change roles',
        });
        return;
    }

    const member = team.members.get(request.userId);
    if (!member) return;

    const oldRole = member.role;

    // Update role
    member.role = request.newRole;
    team.lastModifiedAt = Date.now();

    // Create notification
    const notification: RoleUpdateNotification = {
        userId: request.userId,
        username: member.username,
        oldRole,
        newRole: request.newRole,
        updatedBy: requesterId,
        timestamp: Date.now(),
    };

    // Broadcast to all rooms with this team
    for (const [roomId, teamId] of roomTeams.entries()) {
        if (teamId === team.teamId) {
            io.to(roomId).emit(TeamServiceMsg.ROLE_UPDATED, notification);
        }
    }
}

/**
 * Remove a member from team
 */
export function removeMember(
    socket: Socket,
    io: Server,
    request: RemoveMemberRequest
): void {
    const team = getTeam(request.teamId);
    if (!team) return;

    const requesterId = socket.data.customId || socket.id;
    const requester = team.members.get(requesterId);

    // Only owners can remove members
    if (!requester || requester.role !== 'owner') {
        socket.emit(TeamServiceMsg.PERMISSION_DENIED, {
            action: 'remove_member',
            message: 'Only owners can remove members',
        });
        return;
    }

    const member = team.members.get(request.userId);
    if (!member) return;

    // Prevent removing last owner
    if (member.role === 'owner') {
        const owners = Array.from(team.members.values()).filter(
            (m) => m.role === 'owner'
        );

        if (owners.length === 1) {
            socket.emit(TeamServiceMsg.PERMISSION_DENIED, {
                action: 'remove_member',
                message: 'Cannot remove the last owner',
            });
            return;
        }
    }

    // Remove member
    team.members.delete(request.userId);
    team.lastModifiedAt = Date.now();

    // Create notification
    const notification: MemberNotification = {
        userId: request.userId,
        username: member.username,
        timestamp: Date.now(),
    };

    // Broadcast to all rooms with this team
    for (const [roomId, teamId] of roomTeams.entries()) {
        if (teamId === team.teamId) {
            io.to(roomId).emit(TeamServiceMsg.MEMBER_LEFT, notification);
        }
    }
}

/**
 * Leave team (self-remove)
 */
export function leaveTeam(
    socket: Socket,
    io: Server,
    request: LeaveTeamRequest
): void {
    const team = getTeam(request.teamId);
    if (!team) return;

    const userId = socket.data.customId || socket.id;
    const member = team.members.get(userId);
    if (!member) return;

    // Prevent last owner from leaving
    if (member.role === 'owner') {
        const owners = Array.from(team.members.values()).filter(
            (m) => m.role === 'owner'
        );

        if (owners.length === 1) {
            socket.emit(TeamServiceMsg.PERMISSION_DENIED, {
                action: 'leave_team',
                message: 'You are the last owner. Promote someone else first.',
            });
            return;
        }
    }

    // Remove self
    team.members.delete(userId);
    team.lastModifiedAt = Date.now();

    // Create notification
    const notification: MemberNotification = {
        userId,
        username: member.username,
        timestamp: Date.now(),
    };

    // Broadcast to all rooms with this team
    for (const [roomId, teamId] of roomTeams.entries()) {
        if (teamId === team.teamId) {
            io.to(roomId).emit(TeamServiceMsg.MEMBER_LEFT, notification);
        }
    }
}

/**
 * Check if user is a team member
 */
export function isTeamMember(userId: string, teamId: string): boolean {
    const team = getTeam(teamId);
    return team ? team.members.has(userId) : false;
}

/**
 * Get all members of a team
 */
export function getTeamMembers(teamId: string): TeamMember[] {
    const team = getTeam(teamId);
    return team ? Array.from(team.members.values()) : [];
}

/**
 * Check if user is team owner
 */
export function isTeamOwner(userId: string, teamId: string): boolean {
    const team = getTeam(teamId);
    const member = team?.members.get(userId);
    return member?.role === 'owner';
}

/**
 * Clean up team when room is deleted
 */
export function cleanupTeamForRoom(roomId: string): void {
    roomTeams.delete(roomId);
    // Note: We don't delete the team itself, as it may be used by other rooms
}
