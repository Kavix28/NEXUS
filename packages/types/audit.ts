/**
 * Audit Log Type Definitions
 * 
 * Phase 5A: Lightweight accountability tracking.
 */

/**
 * Auditable actions
 */
export enum AuditAction {
    // File operations
    FILE_CREATED = 'file_created',
    FILE_EDITED = 'file_edited',
    FILE_RENAMED = 'file_renamed',
    FILE_DELETED = 'file_deleted',
    ENTRY_POINT_SET = 'entry_point_set',

    // Execution
    CODE_EXECUTED = 'code_executed',
    EXECUTION_FAILED = 'execution_failed',

    // AI operations
    AI_REQUEST_SENT = 'ai_request_sent',
    AI_DIFF_APPLIED = 'ai_diff_applied',
    AI_DIFF_REJECTED = 'ai_diff_rejected',

    // Team management
    ROLE_CHANGED = 'role_changed',
    MEMBER_ADDED = 'member_added',
    MEMBER_REMOVED = 'member_removed',

    // Security
    PERMISSION_DENIED = 'permission_denied',
    UNAUTHORIZED_ACTION = 'unauthorized_action',

    // Room
    ROOM_CREATED = 'room_created',
    ROOM_JOINED = 'room_joined',
    ROOM_LEFT = 'room_left',
}

/**
 * Audit log entry
 */
export interface AuditEntry {
    id: string;
    timestamp: number;
    roomId: string;
    userId: string;
    username: string;
    action: AuditAction;
    success: boolean;
    metadata: AuditMetadata;
}

/**
 * Action-specific metadata
 */
export type AuditMetadata =
    | FileAuditMetadata
    | ExecutionAuditMetadata
    | AIAuditMetadata
    | TeamAuditMetadata
    | SecurityAuditMetadata
    | RoomAuditMetadata;

/**
 * File operation metadata
 */
export interface FileAuditMetadata {
    type: 'file';
    fileId?: string;
    fileName?: string;
    operation?: string;
    oldName?: string;
    newName?: string;
    language?: string;
}

/**
 * Execution metadata
 */
export interface ExecutionAuditMetadata {
    type: 'execution';
    language?: string;
    entryFile?: string;
    duration?: number; // ms
    exitCode?: number;
    error?: string;
}

/**
 * AI operation metadata
 */
export interface AIAuditMetadata {
    type: 'ai';
    requestType?: string;
    fileId?: string;
    diffSize?: number; // lines changed
    applied?: boolean;
}

/**
 * Team management metadata
 */
export interface TeamAuditMetadata {
    type: 'team';
    teamId?: string;
    targetUserId?: string;
    targetUsername?: string;
    oldRole?: string;
    newRole?: string;
}

/**
 * Security violation metadata
 */
export interface SecurityAuditMetadata {
    type: 'security';
    attemptedAction?: string;
    requiredRole?: string;
    currentRole?: string;
    reason?: string;
}

/**
 * Room operation metadata
 */
export interface RoomAuditMetadata {
    type: 'room';
    teamId?: string;
    isAdHoc?: boolean;
}

/**
 * Audit query filters
 */
export interface AuditQuery {
    roomId?: string;
    userId?: string;
    action?: AuditAction;
    startTime?: number;
    endTime?: number;
    limit?: number;
    successOnly?: boolean;
}

/**
 * Audit statistics
 */
export interface AuditStats {
    totalActions: number;
    successfulActions: number;
    failedActions: number;
    permissionDenials: number;
    actionBreakdown: Record<AuditAction, number>;
    userBreakdown: Record<string, number>; // userId -> action count
    timeRange: {
        start: number;
        end: number;
    };
}
