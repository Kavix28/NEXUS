/**
 * Permission System Types
 * 
 * Phase 5A: Defines all permissions and actions in Nexus.
 */

import { Role } from './team';

/**
 * All possible actions in Nexus
 */
export enum Action {
    // File operations
    CREATE_FILE = 'create_file',
    EDIT_FILE = 'edit_file',
    RENAME_FILE = 'rename_file',
    DELETE_FILE = 'delete_file',
    SET_ENTRY_POINT = 'set_entry_point',
    SELECT_FILE = 'select_file',

    // Workspace operations
    VIEW_WORKSPACE = 'view_workspace',
    SYNC_WORKSPACE = 'sync_workspace',

    // Execution
    EXECUTE_CODE = 'execute_code',
    VIEW_OUTPUT = 'view_output',

    // AI operations
    VIEW_AI_SUGGESTION = 'view_ai_suggestion',
    APPLY_AI_DIFF = 'apply_ai_diff',
    REQUEST_AI = 'request_ai',

    // Team management
    UPDATE_ROLE = 'update_role',
    REMOVE_MEMBER = 'remove_member',
    INVITE_MEMBER = 'invite_member',

    // Room management
    CONFIGURE_ROOM = 'configure_room',
}

/**
 * Permission matrix: Role → Actions
 */
export const PERMISSION_MATRIX: Record<Role, Action[]> = {
    [Role.OWNER]: [
        // All file operations
        Action.CREATE_FILE,
        Action.EDIT_FILE,
        Action.RENAME_FILE,
        Action.DELETE_FILE,
        Action.SET_ENTRY_POINT,
        Action.SELECT_FILE,

        // All workspace operations
        Action.VIEW_WORKSPACE,
        Action.SYNC_WORKSPACE,

        // All execution
        Action.EXECUTE_CODE,
        Action.VIEW_OUTPUT,

        // All AI operations
        Action.VIEW_AI_SUGGESTION,
        Action.APPLY_AI_DIFF,
        Action.REQUEST_AI,

        // All team management
        Action.UPDATE_ROLE,
        Action.REMOVE_MEMBER,
        Action.INVITE_MEMBER,

        // All room management
        Action.CONFIGURE_ROOM,
    ],

    [Role.EDITOR]: [
        // File operations (can modify)
        Action.CREATE_FILE,
        Action.EDIT_FILE,
        Action.RENAME_FILE,
        Action.DELETE_FILE,
        Action.SET_ENTRY_POINT,
        Action.SELECT_FILE,

        // Workspace operations (can view/sync)
        Action.VIEW_WORKSPACE,
        Action.SYNC_WORKSPACE,

        // Execution (can run code)
        Action.EXECUTE_CODE,
        Action.VIEW_OUTPUT,

        // AI operations (can apply)
        Action.VIEW_AI_SUGGESTION,
        Action.APPLY_AI_DIFF,
        Action.REQUEST_AI,

        // NO team management
        // NO room configuration
    ],

    [Role.VIEWER]: [
        // File operations (read-only)
        Action.SELECT_FILE,

        // Workspace operations (read-only)
        Action.VIEW_WORKSPACE,
        Action.SYNC_WORKSPACE,

        // Execution (view only)
        Action.VIEW_OUTPUT,

        // AI operations (view only)
        Action.VIEW_AI_SUGGESTION,

        // NO file modification
        // NO execution
        // NO AI application
        // NO team management
        // NO room configuration
    ],
};

/**
 * Check if a role has permission to perform an action
 */
export function canPerformAction(role: Role, action: Action): boolean {
    return PERMISSION_MATRIX[role].includes(action);
}

/**
 * Get minimum required role for an action
 */
export function getRequiredRole(action: Action): Role {
    // Check from lowest to highest
    if (PERMISSION_MATRIX[Role.VIEWER].includes(action)) {
        return Role.VIEWER;
    }
    if (PERMISSION_MATRIX[Role.EDITOR].includes(action)) {
        return Role.EDITOR;
    }
    return Role.OWNER;
}

/**
 * Get all actions available to a role
 */
export function getAvailableActions(role: Role): Action[] {
    return PERMISSION_MATRIX[role];
}

/**
 * Permission check result
 */
export interface PermissionCheckResult {
    allowed: boolean;
    role: Role;
    requiredRole?: Role;
    reason?: string;
}

/**
 * Map socket events to actions for permission checking
 */
export const EVENT_TO_ACTION: Record<string, Action> = {
    // Workspace events
    'sync-workspace': Action.SYNC_WORKSPACE,
    'create-file': Action.CREATE_FILE,
    'rename-file': Action.RENAME_FILE,
    'delete-file': Action.DELETE_FILE,
    'set-entry-point': Action.SET_ENTRY_POINT,
    'select-file': Action.SELECT_FILE,

    // Code events
    'update-code': Action.EDIT_FILE,

    // Execution events
    'execute-workspace': Action.EXECUTE_CODE,

    // AI events
    'ai-request': Action.REQUEST_AI,
    'apply-ai-diff': Action.APPLY_AI_DIFF,

    // Team events
    'update-role': Action.UPDATE_ROLE,
    'remove-member': Action.REMOVE_MEMBER,
    'invite-member': Action.INVITE_MEMBER,
};

/**
 * Get action from socket event name
 */
export function getActionFromEvent(eventName: string): Action | null {
    return EVENT_TO_ACTION[eventName] || null;
}
