/**
 * Project Template Type Definitions
 * 
 * Phase 5C: Reusable workspace blueprints
 * Templates accelerate project creation with predefined structures.
 */

import type { FileNode } from './workspace';

/**
 * Template visibility scope
 */
export enum TemplateVisibility {
    PRIVATE = 'private',   // Creator only
    TEAM = 'team',         // Team members
    ORG = 'org',           // Organization members
    PUBLIC = 'public',     // Everyone (future feature)
}

/**
 * Template category (optional classification)
 */
export enum TemplateCategory {
    WEB_APP = 'web_app',
    API_SERVER = 'api_server',
    DATA_SCIENCE = 'data_science',
    ALGORITHM = 'algorithm',
    MOBILE_APP = 'mobile_app',
    GAME = 'game',
    CUSTOM = 'custom',
}

/**
 * Project template model
 */
export interface ProjectTemplate {
    templateId: string;
    name: string;
    description: string;

    // Visibility & Scoping
    visibility: TemplateVisibility;
    orgId?: string;   // If org-scoped
    teamId?: string;  // If team-scoped

    // Template Content (workspace snapshot)
    languageSet: string[];
    files: FileNode[];
    entryPoints: [string, string][]; // [language, fileName]

    // Metadata
    createdBy: string;
    createdAt: number;
    version: number; // Incremented on update

    // Optional Classification
    category?: TemplateCategory;
    tags?: string[];

    // Usage Tracking
    usageCount: number;
    lastUsedAt?: number;

    // Immutability flag
    isPublished: boolean; // Once published, content is immutable
}

/**
 * Serialized template for client transmission
 */
export interface TemplateSyncPayload {
    templateId: string;
    name: string;
    description: string;
    visibility: TemplateVisibility;
    languageSet: string[];
    fileCount: number; // Don't send full files for list view
    entryPoints: [string, string][];
    createdBy: string;
    createdAt: number;
    category?: TemplateCategory;
    tags?: string[];
    usageCount: number;
}

/**
 * Full template with content (for instantiation)
 */
export interface TemplateWithContent extends TemplateSyncPayload {
    files: FileNode[];
}

/**
 * Template management requests
 */
export interface CreateTemplateRequest {
    name: string;
    description: string;
    visibility: TemplateVisibility;
    files: FileNode[];
    entryPoints: [string, string][];
    category?: TemplateCategory;
    tags?: string[];
    orgId?: string;
    teamId?: string;
}

export interface UpdateTemplateRequest {
    templateId: string;
    name?: string;
    description?: string;
    category?: TemplateCategory;
    tags?: string[];
    // Note: Cannot update files/content if published
}

export interface PublishTemplateRequest {
    templateId: string;
}

export interface DeleteTemplateRequest {
    templateId: string;
}

export interface UseTemplateRequest {
    templateId: string;
    workspaceName?: string;
}

/**
 * Template query filters
 */
export interface TemplateQueryFilters {
    visibility?: TemplateVisibility;
    category?: TemplateCategory;
    orgId?: string;
    teamId?: string;
    createdBy?: string;
    tags?: string[];
    searchTerm?: string;
}

/**
 * Template usage result
 */
export interface TemplateUsageResult {
    workspaceId: string;
    filesCreated: number;
    languagesIncluded: string[];
    timestamp: number;
}

/**
 * Template statistics
 */
export interface TemplateStats {
    totalTemplates: number;
    byVisibility: Record<TemplateVisibility, number>;
    byCategory: Record<TemplateCategory, number>;
    mostUsed: {
        templateId: string;
        name: string;
        usageCount: number;
    }[];
}

/**
 * Helper functions
 */

export function getTemplateCategoryDisplayName(category: TemplateCategory): string {
    const names: Record<TemplateCategory, string> = {
        [TemplateCategory.WEB_APP]: 'Web Application',
        [TemplateCategory.API_SERVER]: 'API Server',
        [TemplateCategory.DATA_SCIENCE]: 'Data Science',
        [TemplateCategory.ALGORITHM]: 'Algorithm',
        [TemplateCategory.MOBILE_APP]: 'Mobile App',
        [TemplateCategory.GAME]: 'Game',
        [TemplateCategory.CUSTOM]: 'Custom',
    };
    return names[category];
}

export function getTemplateCategoryIcon(category: TemplateCategory): string {
    const icons: Record<TemplateCategory, string> = {
        [TemplateCategory.WEB_APP]: '🌐',
        [TemplateCategory.API_SERVER]: '⚡',
        [TemplateCategory.DATA_SCIENCE]: '📊',
        [TemplateCategory.ALGORITHM]: '🧮',
        [TemplateCategory.MOBILE_APP]: '📱',
        [TemplateCategory.GAME]: '🎮',
        [TemplateCategory.CUSTOM]: '⚙️',
    };
    return icons[category];
}

export function getVisibilityDisplayName(visibility: TemplateVisibility): string {
    const names: Record<TemplateVisibility, string> = {
        [TemplateVisibility.PRIVATE]: 'Private',
        [TemplateVisibility.TEAM]: 'Team',
        [TemplateVisibility.ORG]: 'Organization',
        [TemplateVisibility.PUBLIC]: 'Public',
    };
    return names[visibility];
}

export function getVisibilityIcon(visibility: TemplateVisibility): string {
    const icons: Record<TemplateVisibility, string> = {
        [TemplateVisibility.PRIVATE]: '🔒',
        [TemplateVisibility.TEAM]: '👥',
        [TemplateVisibility.ORG]: '🏢',
        [TemplateVisibility.PUBLIC]: '🌍',
    };
    return icons[visibility];
}
