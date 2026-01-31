/**
 * Language Utilities
 * 
 * Helper functions for language detection, validation, and manipulation.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 * Project: Nexus - Universal AI-Powered IDE
 */

import {
    LANGUAGE_REGISTRY,
    getLanguageById,
    getLanguageByExtension,
    getLanguageByMonacoId,
    type LanguageDefinition,
} from './language-registry';

/**
 * Detect language from filename
 */
export function detectLanguageFromFilename(filename: string): LanguageDefinition | undefined {
    const extension = filename.split('.').pop();
    if (!extension) return undefined;

    return getLanguageByExtension(extension);
}

/**
 * Get file extension for a language
 */
export function getDefaultExtensionForLanguage(languageId: string): string {
    const lang = getLanguageById(languageId);
    return lang?.extensions[0] ?? 'txt';
}

/**
 * Validate if a language exists
 */
export function isValidLanguageId(languageId: string): boolean {
    return getLanguageById(languageId) !== undefined;
}

/**
 * Get language display name
 */
export function getLanguageDisplayName(languageId: string): string {
    const lang = getLanguageById(languageId);
    return lang?.name ?? languageId;
}

/**
 * Get Monaco language ID from our language ID
 */
export function getMonacoLanguageId(languageId: string): string {
    const lang = getLanguageById(languageId);
    return lang?.monacoId ?? 'plaintext';
}

/**
 * Check if language supports execution
 */
export function canExecuteLanguage(languageId: string): boolean {
    const lang = getLanguageById(languageId);
    return lang?.executable ?? false;
}

/**
 * Get execution environment for language
 */
export function getExecutionEnvironment(languageId: string): string | null {
    const lang = getLanguageById(languageId);
    return lang?.executionEnv ?? null;
}

/**
 * Get all supported file extensions
 */
export function getAllSupportedExtensions(): string[] {
    const extensions = new Set<string>();
    LANGUAGE_REGISTRY.forEach(lang => {
        lang.extensions.forEach(ext => extensions.add(ext));
    });
    return Array.from(extensions).sort();
}

/**
 * Format language for display in selector
 */
export function formatLanguageForSelector(lang: LanguageDefinition): {
    label: string;
    value: string;
    category: string;
    executable: boolean;
    description: string;
} {
    return {
        label: lang.name,
        value: lang.id,
        category: lang.category,
        executable: lang.executable,
        description: lang.description,
    };
}

/**
 * Get language statistics
 */
export function getLanguageStats(): {
    total: number;
    executable: number;
    categories: Record<string, number>;
} {
    const categories: Record<string, number> = {};
    let executable = 0;

    LANGUAGE_REGISTRY.forEach(lang => {
        if (lang.executable) executable++;
        categories[lang.category] = (categories[lang.category] || 0) + 1;
    });

    return {
        total: LANGUAGE_REGISTRY.length,
        executable,
        categories,
    };
}
