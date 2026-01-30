/**
 * User & Identity Type Definitions
 * 
 * Phase 7: Authentication, Identity, and Access Control
 * Secure user identity with persistent attribution.
 */

/**
 * Authentication provider
 */
export enum AuthProvider {
  MAGIC_LINK = 'magic_link',
  GOOGLE = 'google',
  GITHUB = 'github',
  ANONYMOUS = 'anonymous',
}

/**
 * User account status
 */
export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  DELETED = 'deleted',
}

/**
 * Authenticated user
 */
export interface User {
  // Stable identity (immutable)
  userId: string; // UUID v4

  // Profile (mutable)
  displayName: string;
  email?: string; // Optional, required for teams/orgs
  emailVerified: boolean;
  avatarUrl?: string;

  // Auth context
  authProvider: AuthProvider;
  providerUserId?: string; // ID from OAuth provider (Google ID, GitHub ID)

  // Status
  status: UserStatus;

  // Timestamps
  createdAt: number;
  lastActiveAt: number;
  emailVerifiedAt?: number;
}

/**
 * Anonymous user (temporary)
 */
export interface AnonymousUser {
  userId: string; // Temporary ID (session-based)
  displayName: string; // e.g., "Guest-1234"
  authProvider: AuthProvider.ANONYMOUS;
  isAnonymous: true;
  createdAt: number;
}

/**
 * User profile update request
 */
export interface UpdateUserProfileRequest {
  displayName?: string;
  avatarUrl?: string;
}

/**
 * User search filters
 */
export interface UserQueryFilters {
  email?: string;
  authProvider?: AuthProvider;
  status?: UserStatus;
  searchTerm?: string; // Search in displayName or email
}

/**
 * Helper to check if user is authenticated
 */
export function isAuthenticated(user: User | AnonymousUser): user is User {
  return user.authProvider !== AuthProvider.ANONYMOUS;
}

/**
 * Helper to get user initials
 */
export function getUserInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Helper to get anonymous display name
 */
export function generateAnonymousDisplayName(): string {
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `Guest-${suffix}`;
}
