/**
 * Organization Type Definitions
 * 
 * Phase 5C: Organization-Level Structure
 * Multi-team collaboration under shared organizational context.
 */

/**
 * Organization roles (distinct from team roles)
 */
export enum OrgRole {
    ORG_OWNER = 'org_owner',     // Full organizational control
    ORG_ADMIN = 'org_admin',     // Manage teams & templates
    ORG_MEMBER = 'org_member',   // Participate in teams only
}

/**
 * Organization member
 */
export interface OrgMember {
    userId: string;
    username: string;
    email?: string;
    orgRole: OrgRole;
    joinedAt: number;
}

/**
 * Organization model
 */
export interface Organization {
    orgId: string;
    name: string;
    description?: string;
    members: Map<string, OrgMember>; // userId -> OrgMember
    teams: string[]; // teamId[]
    createdAt: number;
    createdBy: string; // userId
    lastModifiedAt: number;
}

/**
 * Serialized organization for client transmission
 */
export interface OrganizationSyncPayload {
    orgId: string;
    name: string;
    description?: string;
    members: OrgMember[]; // Array for JSON serialization
    teams: string[];
    createdAt: number;
    createdBy: string;
}

/**
 * Organization standards (advisory, not enforced)
 */
export interface OrgStandards {
    orgId: string;

    // Recommendations
    defaultTemplates: string[]; // Template IDs to suggest
    recommendedLanguages: string[]; // Suggested languages

    // Advisory naming conventions
    namingConventions?: {
        workspace?: string; // e.g., "project-name-YYYY-MM-DD"
        files?: Record<string, string>; // language -> convention
    };

    // Documentation
    documentationUrl?: string;
    notes?: string;

    // Explicitly NOT included:
    // - enforcedLanguages
    // - blockedLanguages
    // - codingStyleRules
    // - linterConfigs
}

/**
 * Organization management requests
 */
export interface CreateOrganizationRequest {
    name: string;
    description?: string;
}

export interface UpdateOrganizationRequest {
    orgId: string;
    name?: string;
    description?: string;
}

export interface UpdateOrgRoleRequest {
    orgId: string;
    userId: string;
    newRole: OrgRole;
}

export interface InviteOrgMemberRequest {
    orgId: string;
    userId: string;
    username: string;
    orgRole: OrgRole;
}

export interface RemoveOrgMemberRequest {
    orgId: string;
    userId: string;
}

export interface AddTeamToOrgRequest {
    orgId: string;
    teamId: string;
}

export interface RemoveTeamFromOrgRequest {
    orgId: string;
    teamId: string;
}

/**
 * Organization role display helpers
 */
export function getOrgRoleDisplayName(role: OrgRole): string {
    switch (role) {
        case OrgRole.ORG_OWNER:
            return 'Owner';
        case OrgRole.ORG_ADMIN:
            return 'Admin';
        case OrgRole.ORG_MEMBER:
            return 'Member';
        default:
            return 'Unknown';
    }
}

export function getOrgRoleEmoji(role: OrgRole): string {
    switch (role) {
        case OrgRole.ORG_OWNER:
            return '👑';
        case OrgRole.ORG_ADMIN:
            return '⚙️';
        case OrgRole.ORG_MEMBER:
            return '👤';
        default:
            return '❓';
    }
}

export function getOrgRoleColor(role: OrgRole): string {
    switch (role) {
        case OrgRole.ORG_OWNER:
            return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
        case OrgRole.ORG_ADMIN:
            return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
        case OrgRole.ORG_MEMBER:
            return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
        default:
            return 'bg-muted text-muted-foreground';
    }
}

/**
 * Check if org role has sufficient permissions
 */
export function hasOrgRoleLevel(userRole: OrgRole, requiredRole: OrgRole): boolean {
    const roleHierarchy = {
        [OrgRole.ORG_MEMBER]: 1,
        [OrgRole.ORG_ADMIN]: 2,
        [OrgRole.ORG_OWNER]: 3,
    };

    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}
