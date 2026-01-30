/**
 * Language Mapping Utility
 * 
 * Maps Monaco Editor language IDs to Piston API language names.
 * Provides validation and clear error messages.
 */

/**
 * Mapping from Monaco Editor language IDs to Piston API language names
 */
const MONACO_TO_PISTON_MAP: Record<string, string> = {
    // Direct matches
    'python': 'python',
    'javascript': 'javascript',
    'java': 'java',
    'ruby': 'ruby',
    'go': 'go',
    'rust': 'rust',
    'php': 'php',
    'swift': 'swift',
    'kotlin': 'kotlin',
    'r': 'r',
    'perl': 'perl',
    'lua': 'lua',
    'haskell': 'haskell',
    'clojure': 'clojure',
    'elixir': 'elixir',
    'erlang': 'erlang',
    'fsharp': 'fsharp',
    'scala': 'scala',
    'bash': 'bash',
    'shell': 'bash',

    // Name transformations
    'cpp': 'c++',
    'c': 'c',
    'csharp': 'c#',
    'typescript': 'typescript',

    // Additional mappings
    'sql': 'sql',
    'html': 'html', // Note: Piston may not support HTML execution
    'css': 'css',   // Note: Piston may not support CSS execution
};

/**
 * Languages that Piston definitively supports
 * (as of Piston v2 API)
 */
const PISTON_SUPPORTED_LANGUAGES = new Set([
    'python',
    'javascript',
    'java',
    'c',
    'c++',
    'c#',
    'ruby',
    'go',
    'rust',
    'php',
    'swift',
    'kotlin',
    'typescript',
    'bash',
    'r',
    'perl',
    'lua',
    'haskell',
    'clojure',
    'elixir',
    'erlang',
    'fsharp',
    'scala',
]);

/**
 * Languages that cannot be executed (markup/styling only)
 */
const NON_EXECUTABLE_LANGUAGES = new Set([
    'html',
    'css',
    'xml',
    'json',
    'yaml',
    'markdown',
    'plaintext',
]);

export interface LanguageMappingResult {
    success: boolean;
    pistonLanguage?: string;
    error?: string;
    errorType?: 'unsupported' | 'non-executable' | 'unknown';
}

/**
 * Map Monaco language ID to Piston language name
 */
export function mapMonacoToPiston(monacoLanguageId: string): LanguageMappingResult {
    const language = monacoLanguageId.toLowerCase();

    // Check if language is non-executable
    if (NON_EXECUTABLE_LANGUAGES.has(language)) {
        return {
            success: false,
            error: `${monacoLanguageId} is a markup/styling language and cannot be executed. Try a programming language like Python, JavaScript, or Java.`,
            errorType: 'non-executable',
        };
    }

    // Get Piston language name
    const pistonLanguage = MONACO_TO_PISTON_MAP[language];

    if (!pistonLanguage) {
        return {
            success: false,
            error: `Language "${monacoLanguageId}" is not recognized. Supported languages: Python, JavaScript, Java, C++, C#, and more.`,
            errorType: 'unknown',
        };
    }

    // Check if Piston supports it
    if (!PISTON_SUPPORTED_LANGUAGES.has(pistonLanguage)) {
        return {
            success: false,
            error: `Language "${monacoLanguageId}" is not supported for execution. Supported languages: Python, JavaScript, Java, C++, C#, Ruby, Go, Rust, PHP, TypeScript, and more.`,
            errorType: 'unsupported',
        };
    }

    return {
        success: true,
        pistonLanguage,
    };
}

/**
 * Get list of supported executable languages (user-friendly names)
 */
export function getSupportedLanguages(): string[] {
    return [
        'Python',
        'JavaScript',
        'TypeScript',
        'Java',
        'C',
        'C++',
        'C#',
        'Ruby',
        'Go',
        'Rust',
        'PHP',
        'Swift',
        'Kotlin',
        'Bash/Shell',
        'R',
        'Perl',
        'Lua',
        'Haskell',
        'Clojure',
        'Elixir',
        'Erlang',
        'F#',
        'Scala',
    ];
}

/**
 * Check if a language is supported for execution
 */
export function isLanguageSupported(monacoLanguageId: string): boolean {
    const result = mapMonacoToPiston(monacoLanguageId);
    return result.success;
}
