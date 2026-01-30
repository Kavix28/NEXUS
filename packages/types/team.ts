/**
 * Team & Role Type Definitions
 * 
 * Phase 5A: Teams, Roles, and Permissions
 * Structured collaboration with role-based access control.
 */

/**
 * User roles in a team
 */
export enum Role {
    OWNER = 'owner',     // Full control
    EDITOR = 'editor',   // Can modify and execute
    VIEWER = 'viewer',   // Read-only access
}

/**
 * Team member with role
 */
export interface TeamMember {
    userId: string;
    username: string;
    role: Role;
    joinedAt: number;
}

/**
 * Team model
 */
export interface Team {
    teamId: string;
    name: string;
    members: Map<string, TeamMember>; // userId -> TeamMember
    createdAt: number;
    createdBy: string; // userId of creator
    lastModifiedAt: number;
}

/**
 * Serialized team for client transmission
 */
export interface TeamSyncPayload {
    teamId: string;
    name: string;
    members: TeamMember[]; // Array for JSON serialization
    createdAt: number;
    createdBy: string;
}

/**
 * Room association with team
 */
export interface RoomTeamAssociation {
    roomId: string;
    teamId?: string; // null/undefined = ad-hoc room
    ownerId?: string; // For ad-hoc rooms only
    createdAt: number;
}

/**
 * Team management requests
 */
export interface CreateTeamRequest {
    name: string;
    initialMembers?: Array<{
        userId: string;
        username: string;
        role: Role;
    }>;
}

export interface UpdateRoleRequest {
    teamId: string;
    userId: string;
    newRole: Role;
}

export interface RemoveMemberRequest {
    teamId: string;
    userId: string;
}

export interface LeaveTeamRequest {
    teamId: string;
}

/**
 * Role update notifications
 */
export interface RoleUpdateNotification {
    userId: string;
    username: string;
    oldRole: Role;
    newRole: Role;
    updatedBy: string; // userId who made the change
    timestamp: number;
}

/**
 * Member join/leave notifications
 */
export interface MemberNotification {
    userId: string;
    username: string;
    role?: Role;
    timestamp: number;
}

/**
 * Permission denied error
 */
export interface PermissionDeniedError {
    action: string;
    requiredRole: Role;
    currentRole: Role;
    message: string;
    timestamp: number;
}

/**
 * Helper to get role display name
 */
export function getRoleDisplayName(role: Role): string {
    switch (role) {
        case Role.OWNER:
            return 'Owner';
        case Role.EDITOR:
            return 'Editor';
        case Role.VIEWER:
            return 'Viewer';
        default:
            return 'Unknown';
    }
}

/**
 * Helper to get role emoji
 */
export function getRoleEmoji(role: Role): string {
    switch (role) {
        case Role.OWNER:
            return '👑';
        case Role.EDITOR:
            return '✏️';
        case Role.VIEWER:
            return '👁️';
        default:
            return '❓';
    }
}

/**
 * Helper to get role color (Tailwind classes)
 */
export function getRoleColor(role: Role): string {
    switch (role) {
        case Role.OWNER:
            return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
        case Role.EDITOR:
            return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
        case Role.VIEWER:
            return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
        default:
            return 'bg-muted text-muted-foreground';
    }
}

/**
 * Check if role has permission level at least as high as required role
 */
export function hasRoleLevel(userRole: Role, requiredRole: Role): boolean {
    const roleHierarchy = {
        [Role.VIEWER]: 1,
        [Role.EDITOR]: 2,
        [Role.OWNER]: 3,
    };

    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}
