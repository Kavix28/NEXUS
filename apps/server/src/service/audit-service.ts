/**
 * Nexus Audit Service
 * 
 * Lightweight accountability tracking.
 * In-memory audit logs for Phase 5A.
 * 
 * Phase 5A: Teams, Roles, and Permissions
 */

import type {
    AuditEntry,
    AuditAction,
    AuditMetadata,
    AuditQuery,
    AuditStats,
} from '@nexus/types/audit';
import type { Action, PermissionCheckResult } from '@nexus/types/permission';

/**
 * In-memory audit log storage
 * Key: roomId
 * Value: Array of audit entries
 */
const auditLogs = new Map<string, AuditEntry[]>();

/**
 * Maximum entries per room
 */
const MAX_ENTRIES_PER_ROOM = 200;

/**
 * Log an action
 */
export function log(entry: Omit<AuditEntry, 'id' | 'timestamp'>): void {
    const fullEntry: AuditEntry = {
        ...entry,
        id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
    };

    // Get or create room log
    let roomLog = auditLogs.get(entry.roomId);
    if (!roomLog) {
        roomLog = [];
        auditLogs.set(entry.roomId, roomLog);
    }

    // Add entry
    roomLog.push(fullEntry);

    // Trim if exceeded max
    if (roomLog.length > MAX_ENTRIES_PER_ROOM) {
        roomLog.shift(); // Remove oldest
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
        console.log(`[Audit] ${entry.action} by ${entry.username} in ${entry.roomId}`);
    }
}

/**
 * Log a file operation
 */
export function logFileOperation(
    roomId: string,
    userId: string,
    username: string,
    action: AuditAction,
    metadata: Partial<AuditMetadata> = {}
): void {
    log({
        roomId,
        userId,
        username,
        action,
        success: true,
        metadata: {
            type: 'file',
            ...metadata,
        } as AuditMetadata,
    });
}

/**
 * Log an execution
 */
export function logExecution(
    roomId: string,
    userId: string,
    username: string,
    success: boolean,
    metadata: Partial<AuditMetadata> = {}
): void {
    log({
        roomId,
        userId,
        username,
        action: success ? AuditAction.CODE_EXECUTED : AuditAction.EXECUTION_FAILED,
        success,
        metadata: {
            type: 'execution',
            ...metadata,
        } as AuditMetadata,
    });
}

/**
 * Log an AI operation
 */
export function logAIOperation(
    roomId: string,
    userId: string,
    username: string,
    action: AuditAction,
    metadata: Partial<AuditMetadata> = {}
): void {
    log({
        roomId,
        userId,
        username,
        action,
        success: true,
        metadata: {
            type: 'ai',
            ...metadata,
        } as AuditMetadata,
    });
}

/**
 * Log a team operation
 */
export function logTeamOperation(
    roomId: string,
    userId: string,
    username: string,
    action: AuditAction,
    metadata: Partial<AuditMetadata> = {}
): void {
    log({
        roomId,
        userId,
        username,
        action,
        success: true,
        metadata: {
            type: 'team',
            ...metadata,
        } as AuditMetadata,
    });
}

/**
 * Log a permission denial
 */
export function logPermissionDenial(
    roomId: string,
    userId: string,
    username: string,
    attemptedAction: Action,
    permissionCheck: PermissionCheckResult
): void {
    log({
        roomId,
        userId,
        username,
        action: AuditAction.PERMISSION_DENIED,
        success: false,
        metadata: {
            type: 'security',
            attemptedAction: attemptedAction.toString(),
            requiredRole: permissionCheck.requiredRole,
            currentRole: permissionCheck.role,
            reason: permissionCheck.reason,
        } as AuditMetadata,
    });
}

/**
 * Query audit logs
 */
export function query(query: AuditQuery): AuditEntry[] {
    const { roomId, userId, action, startTime, endTime, limit = 20, successOnly } = query;

    if (!roomId) return [];

    let entries = auditLogs.get(roomId) || [];

    // Apply filters
    if (userId) {
        entries = entries.filter((e) => e.userId === userId);
    }

    if (action) {
        entries = entries.filter((e) => e.action === action);
    }

    if (startTime) {
        entries = entries.filter((e) => e.timestamp >= startTime);
    }

    if (endTime) {
        entries = entries.filter((e) => e.timestamp <= endTime);
    }

    if (successOnly) {
        entries = entries.filter((e) => e.success);
    }

    // Sort by timestamp descending (newest first)
    entries.sort((a, b) => b.timestamp - a.timestamp);

    // Limit results
    return entries.slice(0, limit);
}

/**
 * Get recent actions for a room
 */
export function getRecentActions(roomId: string, limit: number = 20): AuditEntry[] {
    return query({ roomId, limit });
}

/**
 * Get statistics for a room
 */
export function getStats(roomId: string): AuditStats {
    const entries = auditLogs.get(roomId) || [];

    const stats: AuditStats = {
        totalActions: entries.length,
        successfulActions: 0,
        failedActions: 0,
        permissionDenials: 0,
        actionBreakdown: {} as Record<AuditAction, number>,
        userBreakdown: {},
        timeRange: {
            start: entries.length > 0 ? entries[0].timestamp : 0,
            end: entries.length > 0 ? entries[entries.length - 1].timestamp : 0,
        },
    };

    entries.forEach((entry) => {
        // Success/failure
        if (entry.success) {
            stats.successfulActions++;
        } else {
            stats.failedActions++;
        }

        // Permission denials
        if (entry.action === AuditAction.PERMISSION_DENIED) {
            stats.permissionDenials++;
        }

        // Action breakdown
        stats.actionBreakdown[entry.action] = (stats.actionBreakdown[entry.action] || 0) + 1;

        // User breakdown
        stats.userBreakdown[entry.userId] = (stats.userBreakdown[entry.userId] || 0) + 1;
    });

    return stats;
}

/**
 * Clear audit logs for a room
 */
export function clear(roomId: string): void {
    auditLogs.delete(roomId);
}

/**
 * Get all audit logs (for debugging)
 */
export function getAll(): Map<string, AuditEntry[]> {
    return auditLogs;
}
