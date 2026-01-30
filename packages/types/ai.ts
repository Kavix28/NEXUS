/**
 * AI service types for Nexus IDE.
 * 
 * Multi-model, context-aware AI coding assistant.
 * Professional, safe, and intentional - not gimmicky.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

/**
 * Supported AI capabilities
 */
export enum AICapability {
    EXPLAIN = 'explain',
    GENERATE = 'generate',
    REFACTOR = 'refactor',
    FIX = 'fix',
    DOCUMENT = 'document',
    FREEFORM = 'freeform',
}

/**
 * AI Model provider types
 */
export enum AIProvider {
    OPENAI = 'openai',
    ANTHROPIC = 'anthropic',
    LOCAL = 'local',
    OLLAMA = 'ollama',
}

/**
 * AI Model metadata
 */
export interface AIModel {
    id: string;
    provider: AIProvider;
    name: string;
    description: string;
    capabilities: AICapability[];
    contextWindow: number;
    requiresApiKey: boolean;
    isLocal: boolean;
    isAvailable: boolean;
}

/**
 * Context passed to AI models
 */
export interface AIContext {
    workspaceId: string;
    language: string;
    fileTree: string[];

    activeFile: {
        name: string;
        path: string;
        language: string;
        content: string;
    } | null;

    selection: {
        text: string;
        startLine: number;
        endLine: number;
    } | null;
}

/**
 * Code change proposed by AI
 */
export interface AICodeChange {
    fileId?: string;
    fileName?: string;
    language: string;
    original?: string;
    modified: string;
    startLine?: number;
    endLine?: number;
    explanation: string;
    confidence: number;
}

/**
 * AI response (new comprehensive type)
 */
export interface AIResponseNew {
    id: string;
    modelId: string;
    capability: AICapability;
    text: string;
    codeChanges: AICodeChange[];
    tokensUsed?: number;
    responseTime?: number;
    success: boolean;
    error?: string;
}

/**
 * Legacy types (for backward compatibility)
 */
export interface AIDiff {
    fileId: string;
    before: string;
    after: string;
    summary: string;
    riskLevel: 'low' | 'medium' | 'high';
}

export interface AIResponse {
    type: 'chat' | 'diff';
    content: string;
    diff?: AIDiff;
}

export interface AIMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: number;
    diff?: AIDiff;
}
