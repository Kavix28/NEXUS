/**
 * Nexus Language Registry
 * 
 * Centralized configuration for all supported languages.
 * Defines execution strategies, entry point detection, and compilation rules.
 */

import type { LanguageConfig, LanguageRegistry } from '@nexus/types/language';
import type { FileReference } from '@nexus/types/execution';

/**
 * HTML Configuration
 */
const HTML_CONFIG: LanguageConfig = {
    id: 'html',
    name: 'HTML',
    fileExtensions: ['html', 'htm'],
    supportsMultiFile: true, // Can include CSS/JS
    compilationStrategy: 'none',
    executionCommand: () => 'preview', // Client-side preview
    entryFilePattern: ['index.html', 'main.html', 'home.html'],
    fallbackEntry: (files) => files.find(f => f.name.endsWith('.html')) || null,
    outputMode: 'preview',
};

/**
 * JavaScript Configuration
 */
const JAVASCRIPT_CONFIG: LanguageConfig = {
    id: 'javascript',
    name: 'JavaScript',
    fileExtensions: ['js', 'mjs', 'cjs'],
    supportsMultiFile: true,
    compilationStrategy: 'none',
    executionCommand: (entry) => `node ${entry}`,
    entryFilePattern: ['index.js', 'main.js', 'app.js'],
    fallbackEntry: (files) => files.find(f => f.name === 'package.json')
        ? files.find(f => f.name === 'index.js') || files[0]
        : files.find(f => f.name.endsWith('.js')) || null,
    outputMode: 'terminal',
    pistonLanguage: 'javascript',
};

/**
 * Python Configuration
 */
const PYTHON_CONFIG: LanguageConfig = {
    id: 'python',
    name: 'Python',
    fileExtensions: ['py'],
    supportsMultiFile: true,
    compilationStrategy: 'none',
    executionCommand: (entry) => `python ${entry}`,
    entryFilePattern: ['main.py', '__main__.py', 'app.py', 'run.py'],
    fallbackEntry: (files) => {
        // Look for __main__ module pattern
        const mainModule = files.find(f => f.content.includes('if __name__ == "__main__"'));
        if (mainModule) return mainModule;

        // Fallback to first .py file
        return files.find(f => f.name.endsWith('.py')) || null;
    },
    outputMode: 'terminal',
    pistonLanguage: 'python',
};

/**
 * Java Configuration
 */
const JAVA_CONFIG: LanguageConfig = {
    id: 'java',
    name: 'Java',
    fileExtensions: ['java'],
    supportsMultiFile: true,
    compilationStrategy: 'required',
    executionCommand: (entry) => {
        // Extract class name from filename (Main.java → Main)
        const className = entry.replace('.java', '').split('/').pop();
        return `java ${className}`;
    },
    entryFilePattern: /^.*Main\.java$/i,
    fallbackEntry: (files) => {
        // Look for public static void main method
        const mainFile = files.find(f =>
            f.content.includes('public static void main(String')
        );
        return mainFile || null;
    },
    outputMode: 'terminal',
    pistonLanguage: 'java',
    compileCommand: (files, entry) => {
        // Compile all Java files
        const javaFiles = files.map(f => f.name).join(' ');
        return `javac ${javaFiles}`;
    },
};

/**
 * C++ Configuration
 */
const CPP_CONFIG: LanguageConfig = {
    id: 'cpp',
    name: 'C++',
    fileExtensions: ['cpp', 'cc', 'cxx', 'c++'],
    supportsMultiFile: true,
    compilationStrategy: 'required',
    executionCommand: () => './a.out',
    entryFilePattern: ['main.cpp', 'main.cc'],
    fallbackEntry: (files) => {
        // Look for main() function
        const mainFile = files.find(f =>
            f.content.includes('int main(')
        );
        return mainFile || files.find(f => f.name.endsWith('.cpp')) || null;
    },
    outputMode: 'terminal',
    pistonLanguage: 'c++',
    compileCommand: (files, entry) => {
        const cppFiles = files.map(f => f.name).join(' ');
        return `g++ -o a.out ${cppFiles}`;
    },
};

/**
 * C# Configuration
 */
const CSHARP_CONFIG: LanguageConfig = {
    id: 'csharp',
    name: 'C#',
    fileExtensions: ['cs'],
    supportsMultiFile: true,
    compilationStrategy: 'required',
    executionCommand: () => './program.exe',
    entryFilePattern: ['Program.cs', 'Main.cs'],
    fallbackEntry: (files) => {
        // Look for Main() method
        const mainFile = files.find(f =>
            f.content.includes('static void Main(')
        );
        return mainFile || null;
    },
    outputMode: 'terminal',
    pistonLanguage: 'csharp',
    compileCommand: (files, entry) => {
        const csFiles = files.map(f => f.name).join(' ');
        return `csc /out:program.exe ${csFiles}`;
    },
};

/**
 * CSS Configuration (support file, not executable)
 */
const CSS_CONFIG: LanguageConfig = {
    id: 'css',
    name: 'CSS',
    fileExtensions: ['css'],
    supportsMultiFile: false,
    compilationStrategy: 'none',
    executionCommand: () => 'none',
    entryFilePattern: [],
    fallbackEntry: () => null,
    outputMode: 'preview', // Used with HTML
};

/**
 * TypeScript Configuration
 */
const TYPESCRIPT_CONFIG: LanguageConfig = {
    id: 'typescript',
    name: 'TypeScript',
    fileExtensions: ['ts'],
    supportsMultiFile: true,
    compilationStrategy: 'optional',
    executionCommand: (entry) => `ts-node ${entry}`,
    entryFilePattern: ['index.ts', 'main.ts', 'app.ts'],
    fallbackEntry: (files) => files.find(f => f.name.endsWith('.ts')) || null,
    outputMode: 'terminal',
    pistonLanguage: 'typescript',
};

/**
 * Initialize the language registry with all configurations
 */
export function createLanguageRegistry(): LanguageRegistry {
    const registry: LanguageRegistry = new Map();

    registry.set('html', HTML_CONFIG);
    registry.set('javascript', JAVASCRIPT_CONFIG);
    registry.set('python', PYTHON_CONFIG);
    registry.set('java', JAVA_CONFIG);
    registry.set('cpp', CPP_CONFIG);
    registry.set('c++', CPP_CONFIG); // Alias
    registry.set('csharp', CSHARP_CONFIG);
    registry.set('c#', CSHARP_CONFIG); // Alias
    registry.set('css', CSS_CONFIG);
    registry.set('typescript', TYPESCRIPT_CONFIG);

    return registry;
}

/**
 * Global language registry instance
 */
export const languageRegistry = createLanguageRegistry();

/**
 * Get language configuration by ID
 */
export function getLanguageConfig(languageId: string): LanguageConfig | undefined {
    return languageRegistry.get(languageId.toLowerCase());
}

/**
 * Get language by file extension
 */
export function getLanguageByExtension(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (!ext) return 'plaintext';

    for (const [id, config] of languageRegistry.entries()) {
        if (config.fileExtensions.includes(ext)) {
            return id;
        }
    }

    return 'plaintext';
}

/**
 * Check if a language is supported
 */
export function isLanguageSupported(languageId: string): boolean {
    return languageRegistry.has(languageId.toLowerCase());
}
