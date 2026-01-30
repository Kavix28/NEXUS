/**
 * Nexus Permission Service
 * 
 * Server-side permission validation.
 * Final authority on all permission checks.
 * 
 * Phase 5A: Teams, Roles, and Permissions
 */

import type { Socket } from 'socket.io';
import type { Role, PermissionDeniedError } from '@nexus/types/team';
import type { Action, PermissionCheckResult } from '@nexus/types/permission';
import { canPerformAction, getRequiredRole, getActionFromEvent } from '@nexus/types/permission';
import { getUserRole } from './team-service';
import * as auditService from './audit-service';
import { AuditAction } from '@nexus/types/audit';

/**
 * Check if a user can perform an action in a room
 */
export function canUserPerformAction(
    userId: string,
    roomId: string,
    action: Action
): PermissionCheckResult {
    // Get user's role in this room
    const userRole = getUserRole(userId, roomId);

    // Check permission matrix
    const allowed = canPerformAction(userRole, action);

    if (!allowed) {
        const requiredRole = getRequiredRole(action);

        return {
            allowed: false,
            role: userRole,
            requiredRole,
            reason: `This action requires ${requiredRole} role, but you have ${userRole} role`,
        };
    }

    return {
        allowed: true,
        role: userRole,
    };
}

/**
 * Validate socket event permission
 */
export function validateSocketEvent(
    socket: Socket,
    eventName: string,
    roomId: string
): PermissionCheckResult {
    const userId = socket.data.customId || socket.id;
    const action = getActionFromEvent(eventName);

    if (!action) {
        // Unknown event, allow (might be non-permission-gated event)
        return {
            allowed: true,
            role: getUserRole(userId, roomId),
        };
    }

    return canUserPerformAction(userId, roomId, action);
}

/**
 * Permission check middleware for socket events
 */
export function requirePermission(action: Action) {
    return (socket: Socket, roomId: string): boolean => {
        const userId = socket.data.customId || socket.id;
        const check = canUserPerformAction(userId, roomId, action);

        if (!check.allowed) {
            // Log violation
            auditService.logPermissionDenial(
                roomId,
                userId,
                socket.data.username || 'Unknown',
                action,
                check
            );

            // Send error to client
            const error: PermissionDeniedError = {
                action: action.toString(),
                requiredRole: check.requiredRole!,
                currentRole: check.role,
                message: check.reason || 'Permission denied',
                timestamp: Date.now(),
            };

            socket.emit('permission-denied', error);
        }

        return check.allowed;
    };
}

/**
 * Check if user has minimum role level
 */
export function hasMinimumRole(
    userId: string,
    roomId: string,
    minimumRole: Role
): boolean {
    const userRole = getUserRole(userId, roomId);

    const roleHierarchy = {
        viewer: 1,
        editor: 2,
        owner: 3,
    };

    return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
}

/**
 * Get user's capabilities in a room
 */
export function getUserCapabilities(userId: string, roomId: string): {
    role: Role;
    canCreateFile: boolean;
    canEditFile: boolean;
    canDeleteFile: boolean;
    canExecuteCode: boolean;
    canApplyAI: boolean;
    canManageTeam: boolean;
} {
    const role = getUserRole(userId, roomId);

    return {
        role,
        canCreateFile: canPerformAction(role, 'create_file' as Action),
        canEditFile: canPerformAction(role, 'edit_file' as Action),
        canDeleteFile: canPerformAction(role, 'delete_file' as Action),
        canExecuteCode: canPerformAction(role, 'execute_code' as Action),
        canApplyAI: canPerformAction(role, 'apply_ai_diff' as Action),
        canManageTeam: canPerformAction(role, 'update_role' as Action),
    };
}
