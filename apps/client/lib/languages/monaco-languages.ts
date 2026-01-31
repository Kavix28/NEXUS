/**
 * Monaco Language Configuration
 * 
 * Registers all supported languages with Monaco Editor on application initialization.
 * Ensures proper syntax highlighting and language features for all languages.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 * Project: Nexus - Universal AI-Powered IDE
 */

import type { Monaco } from '@monaco-editor/react';
import { LANGUAGE_REGISTRY } from './language-registry';

/**
 * Register all languages with Monaco Editor
 * 
 * This function should be called during Monaco's beforeMount lifecycle.
 * It ensures all languages in our registry are properly configured.
 */
export function registerLanguages(monaco: Monaco): void {
    console.log('[Monaco] Registering languages...');

    // Monaco already has built-in support for most languages
    // We just need to ensure they're all available

    const registered = new Set<string>();

    LANGUAGE_REGISTRY.forEach(lang => {
        // Skip if already registered
        if (registered.has(lang.monacoId)) {
            return;
        }

        try {
            // Monaco has built-in support for most common languages
            // We're just ensuring they're configured properly

            // Check if language is already registered
            const languages = monaco.languages.getLanguages();
            const exists = languages.some(l => l.id === lang.monacoId);

            if (!exists) {
                // Register custom language if not already present
                monaco.languages.register({
                    id: lang.monacoId,
                    extensions: lang.extensions.map(ext => `.${ext}`),
                    aliases: [lang.name],
                });

                console.log(`[Monaco] Registered custom language: ${lang.name} (${lang.monacoId})`);
            }

            registered.add(lang.monacoId);
        } catch (error) {
            console.warn(`[Monaco] Could not register ${lang.name}:`, error);
        }
    });

    console.log(`[Monaco] Registered ${registered.size} language(s)`);
}

/**
 * Configure language-specific settings
 * 
 * Customize language behavior, formatting, and features.
 */
export function configureLanguageFeatures(monaco: Monaco): void {
    // TypeScript/JavaScript configuration
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
        target: monaco.languages.typescript.ScriptTarget.ES2020,
        allowNonTsExtensions: true,
        moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
        module: monaco.languages.typescript.ModuleKind.ESNext,
        noEmit: true,
        esModuleInterop: true,
        jsx: monaco.languages.typescript.JsxEmit.React,
        reactNamespace: 'React',
        allowJs: true,
        typeRoots: ['node_modules/@types'],
    });

    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
        target: monaco.languages.typescript.ScriptTarget.ES2020,
        allowNonTsExtensions: true,
        allowJs: true,
        module: monaco.languages.typescript.ModuleKind.ESNext,
        noEmit: true,
    });

    // Disable certain diagnostics to reduce noise
    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
        diagnosticCodesToIgnore: [
            2792, // Cannot find module (for imports)
        ],
    });

    // JSON configuration
    monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
        validate: true,
        allowComments: true,
        schemas: [],
        enableSchemaRequest: true,
    });

    console.log('[Monaco] Configured language features');
}

/**
 * Initialize Monaco language support
 * 
 * Call this during Monaco's beforeMount lifecycle.
 */
export function initializeMonacoLanguages(monaco: Monaco): void {
    registerLanguages(monaco);
    configureLanguageFeatures(monaco);
    console.log('[Monaco] Language support initialized');
}
