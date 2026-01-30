/**
 * Authentication Type Definitions
 * 
 * Phase 7: Authentication flows and session management
 */

import type { User } from './user';

/**
 * JWT Access token payload
 */
export interface AccessTokenPayload {
    userId: string;
    email?: string;
    displayName: string;
    authProvider: string;
    iat: number; // IssuedAt
    exp: number; // Expires
}

/**
 * JWT Refresh token payload
 */
export interface RefreshTokenPayload {
    userId: string;
    tokenId: string; // For revocation
    iat: number;
    exp: number;
}

/**
 * Auth session
 */
export interface AuthSession {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
    user: User;
}

/**
 * Magic link request
 */
export interface MagicLinkRequest {
    email: string;
}

/**
 * Magic link verification
 */
export interface MagicLinkVerification {
    token: string;
}

/**
 * OAuth callback data
 */
export interface OAuthProfile {
    id: string; // Provider user ID
    email?: string;
    displayName: string;
    avatarUrl?: string;
    provider: 'google' | 'github';
}

/**
 * Token refresh request
 */
export interface TokenRefreshRequest {
    refreshToken: string;
}

/**
 * Token refresh response
 */
export interface TokenRefreshResponse {
    accessToken: string;
    refreshToken: string;
}

/**
 * Auth error types
 */
export enum AuthErrorCode {
    INVALID_TOKEN = 'invalid_token',
    EXPIRED_TOKEN = 'expired_token',
    REVOKED_TOKEN = 'revoked_token',
    INVALID_EMAIL = 'invalid_email',
    USER_NOT_FOUND = 'user_not_found',
    USER_SUSPENDED = 'user_suspended',
    RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
    CSRF_MISMATCH = 'csrf_mismatch',
}

/**
 * Auth error
 */
export interface AuthError {
    code: AuthErrorCode;
    message: string;
    details?: Record<string, any>;
}

/**
 * Auth-required notification
 */
export interface AuthRequiredNotification {
    action: string; // e.g., 'save_workspace', 'join_team'
    message: string;
    redirectUrl?: string;
}
