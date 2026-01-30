/**
 * Nexus Language Configuration Types
 * 
 * Defines language support and execution strategies.
 */

import type { FileReference, OutputMode, CompilationStrategy } from './execution';

/**
 * Language configuration for a supported language
 */
export interface LanguageConfig {
    id: string;
    name: string;
    fileExtensions: string[];
    supportsMultiFile: boolean;
    compilationStrategy: CompilationStrategy;
    /**
     * Generate execution command for the entry file
     */
    executionCommand: (entryFile: string) => string;
    /**
     * Pattern to match entry file names (e.g., main.py, index.html)
     */
    entryFilePattern: RegExp | string[];
    /**
     * Fallback logic to find entry file if no pattern match
     */
    fallbackEntry: (files: FileReference[]) => FileReference | null;
    /**
     * Output mode for this language
     */
    outputMode: OutputMode;
    /**
     * Piston API language identifier (if applicable)
     */
    pistonLanguage?: string;
    /**
     * Optional compile command before execution
     */
    compileCommand?: (files: FileReference[], entryFile: FileReference) => string;
}

/**
 * Registry of all supported languages
 */
export type LanguageRegistry = Map<string, LanguageConfig>;
