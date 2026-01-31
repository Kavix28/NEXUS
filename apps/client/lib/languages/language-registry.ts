/**
 * Language Registry
 * 
 * Centralized registry of all supported programming languages in Nexus.
 * Provides a scalable, maintainable approach to multi-language support.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 * Project: Nexus - Universal AI-Powered IDE
 */

/**
 * Language category for organization and filtering
 */
export enum LanguageCategory {
    WEB = 'Web Development',
    BACKEND = 'Backend & Server',
    SYSTEMS = 'Systems Programming',
    DATA_SCIENCE = 'Data Science & AI',
    MOBILE = 'Mobile Development',
    SCRIPTING = 'Scripting  & Automation',
    CONFIG = 'Configuration & Data',
    MARKUP = 'Markup & Documentation',
    ACADEMIC = 'Academic & Research',
}

/**
 * Execution environment type
 */
export enum ExecutionEnvironment {
    NODE = 'node',
    PYTHON = 'python',
    BROWSER = 'browser',
    NONE = 'none',
}

/**
 * Language definition interface
 */
export interface LanguageDefinition {
    /** Unique language identifier */
    id: string;

    /** Display name */
    name: string;

    /** Monaco editor language ID */
    monacoId: string;

    /** File extensions (e.g., ['ts', 'tsx']) */
    extensions: string[];

    /** Language category */
    category: LanguageCategory;

    /** Is this language executable? */
    executable: boolean;

    /** Execution environment (if executable) */
    executionEnv?: ExecutionEnvironment;

    /** Icon name suggestion (lucide-react) */
    icon?: string;

    /** Short description */
    description: string;

    /** Typical use cases */
    useCases: string[];

    /** AI prompt keywords for context */
    aiKeywords: string[];

    /** Common libraries/frameworks */
    ecosystem?: string[];
}

/**
 * Complete Language Registry
 * 
 * This is the single source of truth for all language configurations.
 * To add a new language, simply add an entry here.
 */
export const LANGUAGE_REGISTRY: LanguageDefinition[] = [
    // ==================== WEB DEVELOPMENT ====================
    {
        id: 'html',
        name: 'HTML',
        monacoId: 'html',
        extensions: ['html', 'htm'],
        category: LanguageCategory.WEB,
        executable: false,
        icon: 'Code2',
        description: 'HyperText Markup Language - the standard markup language for web pages',
        useCases: ['Web pages', 'Email templates', 'UI structure'],
        aiKeywords: ['semantic HTML', 'accessibility', 'SEO', 'web standards'],
        ecosystem: ['HTML5', 'Web Components'],
    },
    {
        id: 'css',
        name: 'CSS',
        monacoId: 'css',
        extensions: ['css'],
        category: LanguageCategory.WEB,
        executable: false,
        icon: 'Palette',
        description: 'Cascading Style Sheets - for styling web pages',
        useCases: ['Web styling', 'Responsive design', 'Animations'],
        aiKeywords: ['flexbox', 'grid', 'responsive design', 'CSS3', 'animations'],
        ecosystem: ['Tailwind CSS', 'Bootstrap', 'Sass'],
    },
    {
        id: 'scss',
        name: 'SCSS',
        monacoId: 'scss',
        extensions: ['scss'],
        category: LanguageCategory.WEB,
        executable: false,
        icon: 'Palette',
        description: 'Sassy CSS - CSS with superpowers',
        useCases: ['Advanced styling', 'Design systems', 'Maintainable CSS'],
        aiKeywords: ['variables', 'nesting', 'mixins', 'Sass'],
        ecosystem: ['Sass', 'PostCSS'],
    },
    {
        id: 'javascript',
        name: 'JavaScript',
        monacoId: 'javascript',
        extensions: ['js', 'mjs', 'cjs'],
        category: LanguageCategory.WEB,
        executable: true,
        executionEnv: ExecutionEnvironment.NODE,
        icon: 'FileCode',
        description: 'The programming language of the web',
        useCases: ['Web development', 'Backend (Node.js)', 'Automation'],
        aiKeywords: ['ES6+', 'async/await', 'promises', 'closures', 'prototypes'],
        ecosystem: ['React', 'Vue', 'Express', 'Next.js'],
    },
    {
        id: 'typescript',
        name: 'TypeScript',
        monacoId: 'typescript',
        extensions: ['ts'],
        category: LanguageCategory.WEB,
        executable: true,
        executionEnv: ExecutionEnvironment.NODE,
        icon: 'FileCode',
        description: 'JavaScript with static typing',
        useCases: ['Type-safe web apps', 'Large-scale applications', 'API development'],
        aiKeywords: ['types', 'interfaces', 'generics', 'type safety', 'strict mode'],
        ecosystem: ['React', 'Angular', 'NestJS', 'tRPC'],
    },
    {
        id: 'tsx',
        name: 'TypeScript React',
        monacoId: 'typescript',
        extensions: ['tsx'],
        category: LanguageCategory.WEB,
        executable: true,
        executionEnv: ExecutionEnvironment.NODE,
        icon: 'FileCode',
        description: 'TypeScript with JSX support for React',
        useCases: ['React components', 'UI development'],
        aiKeywords: ['React', 'JSX', 'components', 'hooks', 'TypeScript'],
        ecosystem: ['React', 'Next.js', 'Remix'],
    },
    {
        id: 'jsx',
        name: 'JavaScript React',
        monacoId: 'javascript',
        extensions: ['jsx'],
        category: LanguageCategory.WEB,
        executable: true,
        executionEnv: ExecutionEnvironment.NODE,
        icon: 'FileCode',
        description: 'JavaScript with JSX support for React',
        useCases: ['React components', 'UI development'],
        aiKeywords: ['React', 'JSX', 'components', 'hooks'],
        ecosystem: ['React', 'Next.js'],
    },

    // ==================== BACKEND & SERVER ====================
    {
        id: 'python',
        name: 'Python',
        monacoId: 'python',
        extensions: ['py', 'pyw'],
        category: LanguageCategory.BACKEND,
        executable: true,
        executionEnv: ExecutionEnvironment.PYTHON,
        icon: 'FileCode',
        description: 'Versatile, readable, and powerful programming language',
        useCases: ['Web backends', 'Data science', 'Automation', 'AI/ML'],
        aiKeywords: ['PEP8', 'duck typing', 'pythonic', 'list comprehensions', 'decorators'],
        ecosystem: ['Django', 'Flask', 'FastAPI', 'NumPy', 'Pandas'],
    },
    {
        id: 'java',
        name: 'Java',
        monacoId: 'java',
        extensions: ['java'],
        category: LanguageCategory.BACKEND,
        executable: false,
        icon: 'Coffee',
        description: 'Enterprise-grade object-oriented programming language',
        useCases: ['Enterprise applications', 'Android apps', 'Backend services'],
        aiKeywords: ['OOP', 'SOLID', 'design patterns', 'strong typing', 'JVM'],
        ecosystem: ['Spring Boot', 'Hibernate', 'Maven', 'Gradle'],
    },
    {
        id: 'go',
        name: 'Go',
        monacoId: 'go',
        extensions: ['go'],
        category: LanguageCategory.BACKEND,
        executable: false,
        icon: 'Zap',
        description: 'Fast, statically typed language for scalable systems',
        useCases: ['Microservices', 'CLI tools', 'Cloud infrastructure'],
        aiKeywords: ['goroutines', 'channels', 'interfaces', 'simplicity', 'concurrency'],
        ecosystem: ['Gin', 'Echo', 'gRPC', 'Docker'],
    },
    {
        id: 'rust',
        name: 'Rust',
        monacoId: 'rust',
        extensions: ['rs'],
        category: LanguageCategory.BACKEND,
        executable: false,
        icon: 'Shield',
        description: 'Memory-safe systems programming language',
        useCases: ['Systems programming', 'WebAssembly', 'Performance-critical apps'],
        aiKeywords: ['ownership', 'borrowing', 'memory safety', 'zero-cost abstractions'],
        ecosystem: ['Tokio', 'Actix', 'Rocket', 'Tauri'],
    },
    {
        id: 'php',
        name: 'PHP',
        monacoId: 'php',
        extensions: ['php'],
        category: LanguageCategory.BACKEND,
        executable: false,
        icon: 'Globe',
        description: 'Server-side scripting language for web development',
        useCases: ['Web backends', 'CMS development', 'Server scripting'],
        aiKeywords: ['server-side', 'dynamic content', 'sessions', 'databases'],
        ecosystem: ['Laravel', 'Symfony', 'WordPress', 'Composer'],
    },
    {
        id: 'ruby',
        name: 'Ruby',
        monacoId: 'ruby',
        extensions: ['rb'],
        category: LanguageCategory.BACKEND,
        executable: false,
        icon: 'Gem',
        description: 'Elegant, productive programming language',
        useCases: ['Web development', 'Scripting', 'Automation'],
        aiKeywords: ['readable', 'blocks', 'metaprogramming', 'DSLs'],
        ecosystem: ['Ruby on Rails', 'Sinatra', 'RSpec'],
    },

    // ==================== SYSTEMS PROGRAMMING ====================
    {
        id: 'c',
        name: 'C',
        monacoId: 'c',
        extensions: ['c', 'h'],
        category: LanguageCategory.SYSTEMS,
        executable: false,
        icon: 'Cpu',
        description: 'Low-level procedural programming language',
        useCases: ['Operating systems', 'Embedded systems', 'System software'],
        aiKeywords: ['pointers', 'manual memory management', 'low-level', 'performance'],
        ecosystem: ['GCC', 'Clang', 'Make'],
    },
    {
        id: 'cpp',
        name: 'C++',
        monacoId: 'cpp',
        extensions: ['cpp', 'cc', 'cxx', 'hpp', 'hxx'],
        category: LanguageCategory.SYSTEMS,
        executable: false,
        icon: 'Cpu',
        description: 'High-performance object-oriented systems language',
        useCases: ['Game development', 'High-performance apps', 'System software'],
        aiKeywords: ['OOP', 'templates', 'RAII', 'STL', 'memory management'],
        ecosystem: ['Qt', 'Boost', 'CMake', 'Unreal Engine'],
    },
    {
        id: 'csharp',
        name: 'C#',
        monacoId: 'csharp',
        extensions: ['cs'],
        category: LanguageCategory.SYSTEMS,
        executable: false,
        icon: 'Hash',
        description: 'Modern, object-oriented language for .NET',
        useCases: ['Windows apps', 'Game development (Unity)', 'Enterprise software'],
        aiKeywords: ['OOP', 'LINQ', '.NET', 'async/await', 'strong typing'],
        ecosystem: ['.NET', 'ASP.NET', 'Unity', 'Xamarin'],
    },
    {
        id: 'zig',
        name: 'Zig',
        monacoId: 'zig',
        extensions: ['zig'],
        category: LanguageCategory.SYSTEMS,
        executable: false,
        icon: 'Zap',
        description: 'Modern alternative to C with compile-time execution',
        useCases: ['Systems programming', 'Embedded software', 'Performance-critical code'],
        aiKeywords: ['comptime', 'no hidden control flow', 'manual memory', 'simple'],
        ecosystem: ['Zig build system'],
    },

    // ==================== DATA SCIENCE & AI ====================
    {
        id: 'r',
        name: 'R',
        monacoId: 'r',
        extensions: ['r', 'R'],
        category: LanguageCategory.DATA_SCIENCE,
        executable: false,
        icon: 'BarChart',
        description: 'Statistical computing and graphics language',
        useCases: ['Statistical analysis', 'Data visualization', 'Research'],
        aiKeywords: ['statistics', 'data frames', 'ggplot2', 'vectorization'],
        ecosystem: ['tidyverse', 'ggplot2', 'Shiny', 'RStudio'],
    },
    {
        id: 'julia',
        name: 'Julia',
        monacoId: 'julia',
        extensions: ['jl'],
        category: LanguageCategory.DATA_SCIENCE,
        executable: false,
        icon: 'TrendingUp',
        description: 'High-performance dynamic language for scientific computing',
        useCases: ['Numerical computing', 'Machine learning', 'Scientific research'],
        aiKeywords: ['multiple dispatch', 'JIT compilation', 'performance', 'scientific'],
        ecosystem: ['Flux.jl', 'Plots.jl', 'DataFrames.jl'],
    },

    // ==================== MOBILE DEVELOPMENT ====================
    {
        id: 'kotlin',
        name: 'Kotlin',
        monacoId: 'kotlin',
        extensions: ['kt', 'kts'],
        category: LanguageCategory.MOBILE,
        executable: false,
        icon: 'Smartphone',
        description: 'Modern JVM language for Android development',
        useCases: ['Android apps', 'Backend services', 'Multiplatform apps'],
        aiKeywords: ['null safety', 'coroutines', 'extension functions', 'JVM interop'],
        ecosystem: ['Android', 'Ktor', 'Compose', 'Kotlin Multiplatform'],
    },
    {
        id: 'swift',
        name: 'Swift',
        monacoId: 'swift',
        extensions: ['swift'],
        category: LanguageCategory.MOBILE,
        executable: false,
        icon: 'Smartphone',
        description: 'Apple\'s modern language for iOS and macOS',
        useCases: ['iOS apps', 'macOS apps', 'Server-side Swift'],
        aiKeywords: ['optionals', 'protocols', 'value types', 'safety', 'performance'],
        ecosystem: ['SwiftUI', 'UIKit', 'Vapor', 'Combine'],
    },

    // ==================== SCRIPTING & AUTOMATION ====================
    {
        id: 'bash',
        name: 'Bash',
        monacoId: 'shell',
        extensions: ['sh', 'bash'],
        category: LanguageCategory.SCRIPTING,
        executable: false,
        icon: 'Terminal',
        description: 'Unix shell and command language',
        useCases: ['System automation', 'DevOps scripts', 'Shell scripting'],
        aiKeywords: ['pipes', 'redirection', 'shell scripting', 'automation'],
        ecosystem: ['GNU coreutils', 'grep', 'awk', 'sed'],
    },
    {
        id: 'powershell',
        name: 'PowerShell',
        monacoId: 'powershell',
        extensions: ['ps1', 'psm1', 'psd1'],
        category: LanguageCategory.SCRIPTING,
        executable: false,
        icon: 'Terminal',
        description: 'Microsoft\'s task automation and configuration framework',
        useCases: ['Windows automation', 'System administration', 'DevOps'],
        aiKeywords: ['cmdlets', 'pipelines', 'objects', 'Windows management'],
        ecosystem: ['PowerShell Core', 'Azure PowerShell', 'Windows PowerShell'],
    },

    // ==================== CONFIG & DATA ====================
    {
        id: 'json',
        name: 'JSON',
        monacoId: 'json',
        extensions: ['json'],
        category: LanguageCategory.CONFIG,
        executable: false,
        icon: 'Braces',
        description: 'JavaScript Object Notation - lightweight data format',
        useCases: ['Configuration', 'Data exchange', 'API responses'],
        aiKeywords: ['data format', 'configuration', 'serialization'],
        ecosystem: ['JSON Schema'],
    },
    {
        id: 'yaml',
        name: 'YAML',
        monacoId: 'yaml',
        extensions: ['yaml', 'yml'],
        category: LanguageCategory.CONFIG,
        executable: false,
        icon: 'FileText',
        description: 'Human-readable data serialization format',
        useCases: ['Configuration', 'CI/CD', 'Kubernetes manifests'],
        aiKeywords: ['indentation', 'human-readable', 'configuration'],
        ecosystem: ['Kubernetes', 'GitHub Actions', 'Ansible'],
    },
    {
        id: 'toml',
        name: 'TOML',
        monacoId: 'ini',
        extensions: ['toml'],
        category: LanguageCategory.CONFIG,
        executable: false,
        icon: 'Settings',
        description: 'Tom\'s Obvious, Minimal Language - config file format',
        useCases: ['Configuration files', 'Package manifests'],
        aiKeywords: ['configuration', 'simple', 'obvious'],
        ecosystem: ['Cargo (Rust)', 'Poetry (Python)'],
    },
    {
        id: 'xml',
        name: 'XML',
        monacoId: 'xml',
        extensions: ['xml'],
        category: LanguageCategory.CONFIG,
        executable: false,
        icon: 'Code',
        description: 'Extensible Markup Language - structured data format',
        useCases: ['Data exchange', 'Configuration', 'Document formats'],
        aiKeywords: ['hierarchical', 'markup', 'schema'],
        ecosystem: ['XSLT', 'XPath', 'XML Schema'],
    },
    {
        id: 'dockerfile',
        name: 'Dockerfile',
        monacoId: 'dockerfile',
        extensions: ['dockerfile', 'Dockerfile'],
        category: LanguageCategory.CONFIG,
        executable: false,
        icon: 'Package',
        description: 'Instructions for building Docker images',
        useCases: ['Container deployment', 'DevOps', 'Microservices'],
        aiKeywords: ['Docker', 'containers', 'images', 'layers'],
        ecosystem: ['Docker', 'Docker Compose', 'Kubernetes'],
    },
    {
        id: 'sql',
        name: 'SQL',
        monacoId: 'sql',
        extensions: ['sql'],
        category: LanguageCategory.CONFIG,
        executable: false,
        icon: 'Database',
        description: 'Structured Query Language for databases',
        useCases: ['Database queries', 'Data analysis', 'Database management'],
        aiKeywords: ['queries', 'joins', 'normalization', 'ACID'],
        ecosystem: ['PostgreSQL', 'MySQL', 'SQLite', 'SQL Server'],
    },

    // ==================== MARKUP & DOCUMENTATION ====================
    {
        id: 'markdown',
        name: 'Markdown',
        monacoId: 'markdown',
        extensions: ['md', 'markdown'],
        category: LanguageCategory.MARKUP,
        executable: false,
        icon: 'FileText',
        description: 'Lightweight markup language for formatting text',
        useCases: ['Documentation', 'README files', 'Blogs'],
        aiKeywords: ['formatting', 'documentation', 'readability'],
        ecosystem: ['GitHub', 'GitLab', 'Jekyll'],
    },
    {
        id: 'latex',
        name: 'LaTeX',
        monacoId: 'latex',
        extensions: ['tex', 'latex'],
        category: LanguageCategory.MARKUP,
        executable: false,
        icon: 'FileText',
        description: 'Document preparation system for high-quality typesetting',
        useCases: ['Academic papers', 'Technical documentation', 'Books'],
        aiKeywords: ['typesetting', 'mathematics', 'academic', 'publishing'],
        ecosystem: ['TeX Live', 'MikTeX', 'Overleaf'],
    },

    // ==================== ACADEMIC & RESEARCH ====================
    {
        id: 'matlab',
        name: 'MATLAB',
        monacoId: 'matlab',
        extensions: ['m'],
        category: LanguageCategory.ACADEMIC,
        executable: false,
        icon: 'Calculator',
        description: 'Numerical computing environment for engineering and science',
        useCases: ['Numerical analysis', 'Signal processing', 'Engineering'],
        aiKeywords: ['matrices', 'numerical computing', 'simulations'],
        ecosystem: ['Simulink', 'MATLAB Toolboxes'],
    },
    {
        id: 'haskell',
        name: 'Haskell',
        monacoId: 'haskell',
        extensions: ['hs'],
        category: LanguageCategory.ACADEMIC,
        executable: false,
        icon: 'BookOpen',
        description: 'Pure functional programming language',
        useCases: ['Functional programming', 'Type systems research', 'Compilers'],
        aiKeywords: ['pure functional', 'lazy evaluation', 'type classes', 'monads'],
        ecosystem: ['GHC', 'Cabal', 'Stack', 'Haskell Platform'],
    },
    {
        id: 'scala',
        name: 'Scala',
        monacoId: 'scala',
        extensions: ['scala', 'sc'],
        category: LanguageCategory.ACADEMIC,
        executable: false,
        icon: 'Code2',
        description: 'Multi-paradigm language combining OOP and functional programming',
        useCases: ['Big data', 'Backend services', 'Functional programming'],
        aiKeywords: ['functional', 'OOP', 'type inference', 'JVM', 'scalability'],
        ecosystem: ['Spark', 'Akka', 'Play Framework', 'sbt'],
    },
    {
        id: 'lisp',
        name: 'Lisp',
        monacoId: 'lisp',
        extensions: ['lisp', 'lsp', 'cl'],
        category: LanguageCategory.ACADEMIC,
        executable: false,
        icon: 'Coffee',
        description: 'Historical AI language with powerful macros',
        useCases: ['AI research', 'Symbolic computation', 'Language research'],
        aiKeywords: ['S-expressions', 'macros', 'symbolic', 'homoiconicity'],
        ecosystem: ['Common Lisp', 'Scheme', 'Clojure'],
    },
];

/**
 * Get language by ID
 */
export function getLanguageById(id: string): LanguageDefinition | undefined {
    return LANGUAGE_REGISTRY.find(lang => lang.id === id);
}

/**
 * Get language by file extension
 */
export function getLanguageByExtension(extension: string): LanguageDefinition | undefined {
    const ext = extension.toLowerCase().replace(/^\./, '');
    return LANGUAGE_REGISTRY.find(lang => lang.extensions.includes(ext));
}

/**
 * Get language by Monaco ID
 */
export function getLanguageByMonacoId(monacoId: string): LanguageDefinition | undefined {
    return LANGUAGE_REGISTRY.find(lang => lang.monacoId === monacoId);
}

/**
 * Get languages by category
 */
export function getLanguagesByCategory(category: LanguageCategory): LanguageDefinition[] {
    return LANGUAGE_REGISTRY.filter(lang => lang.category === category);
}

/**
 * Get all executable languages
 */
export function getExecutableLanguages(): LanguageDefinition[] {
    return LANGUAGE_REGISTRY.filter(lang => lang.executable);
}

/**
 * Get all categories
 */
export function getAllCategories(): LanguageCategory[] {
    return Object.values(LanguageCategory);
}

/**
 * Check if a language is executable
 */
export function isLanguageExecutable(languageId: string): boolean {
    const lang = getLanguageById(languageId);
    return lang?.executable ?? false;
}

/**
 * Get default language (JavaScript)
 */
export function getDefaultLanguage(): LanguageDefinition {
    return getLanguageById('javascript')!;
}
