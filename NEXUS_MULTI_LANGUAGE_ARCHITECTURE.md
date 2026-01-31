# Nexus - Multi-Language Architecture Documentation

**Author:** Kavix28  
**Project:** Nexus - Universal AI-Powered Collaborative IDE  
**Date:** January 30, 2026

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Principles](#architecture-principles)
3. [Language System Architecture](#language-system-architecture)
4. [AI Orchestration Architecture](#ai-orchestration-architecture)
5. [Data Flow](#data-flow)
6. [Component Interaction](#component-interaction)
7. [Extension Points](#extension-points)
8. [Design Decisions](#design-decisions)

---

## System Overview

Nexus is a **universal, collaborative, AI-powered IDE** that supports 40+ programming languages with language-aware AI assistance.

### Core Capabilities

- **Universal Language Support:** Write code in any mainstream programming language
- **Language-Aware AI:** Ollama-powered AI that understands language-specific idioms and best practices
- **Real-Time Collaboration:** Multiple users can code together simultaneously
- **Execution Environment:** Run JavaScript, TypeScript, Python, and other interpreted languages directly
- **Professional UX:** VS Code-like experience with Monaco Editor

### Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Editor:** Monaco Editor (VS Code engine)
- **AI:** Ollama (local), with Optional OpenAI/Anthropic support
- **Real-Time:** Socket.IO
- **Styling:** Tailwind CSS
- **State Management:** Zustand

---

## Architecture Principles

### 1. Registry Pattern
**Principle:** Single source of truth for configuration

- All language metadata stored in `LANGUAGE_REGISTRY`
- Components query registry, never hardcode language logic
- New languages added by extending registry, not modifying components

**Benefits:**
- Scalable (add languages without touching UI code)
- Maintainable (one place to update language info)
- Testable (easy to mock registry)

### 2. Prompt Engineering Over Model Training
**Principle:** Make AI language-aware through prompts, not fine-tuning

- System prompts injected dynamically per language
- No model training required (practical constraint)
- Prompts can be updated instantly

**Benefits:**
- No GPU clusters needed
- Iterate quickly on AI behavior
- Works with any Ollama model

### 3. Separation of Concerns
**Principle:** Each module has a single, well-defined responsibility

- **Language Registry:** Language metadata
- **Monaco Integration:** Syntax highlighting and editor features
- **AI Prompts:** Language-aware context
- **AI Service:** Model management and request routing
- **UI Components:** Presentation and user interaction

### 4. Graceful Degradation
**Principle:** System works even when components fail

- AI offline → Show helpful message, editor still works
- Ollama not installed → Suggest installation, don't crash
- Unknown language → Fall back to plaintext
- Execution unavailable → Disable run button, explain why

---

## Language System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    LANGUAGE REGISTRY                          │
│              (lib/languages/language-registry.ts)             │
│                                                               │
│  const LANGUAGE_REGISTRY: LanguageDefinition[] = [           │
│      {                                                        │
│          id: 'python',                                        │
│          name: 'Python',                                      │
│          monacoId: 'python',                                  │
│          extensions: ['py'],                                  │
│          category: LanguageCategory.BACKEND,                  │
│          executable: true,                                    │
│          executionEnv: ExecutionEnvironment.PYTHON,           │
│          aiKeywords: ['PEP8', 'pythonic', ...],              │
│         ecosystem: ['Django', 'NumPy', ...],                 │
│      },                                                       │
│      // ... 40+ languages                                     │
│  ]                                                            │
└────────────────┬────────────────────────────────┬────────────┘
                 │                                │
        ┌────────┴────────┐              ┌────────┴────────┐
        │                 │              │                 │
        ▼                 ▼              ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Monaco     │  │  Language    │  │  AI Prompt   │  │  Execution   │
│ Registration │  │  Detection   │  │  Builder     │  │  Engine      │
│              │  │              │  │              │  │              │
│ - Syntax     │  │ - By ext.    │  │ - System     │  │ - Node.js    │
│   highlighting│  │ - By Monaco  │  │   prompts    │  │ - Python     │
│ - Autocomplete│  │   ID         │  │ - Language   │  │ - Browser    │
│ - Validation │  │ - Manual     │  │   context    │  │ - None       │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

### Components

#### 1. Language Registry (`lib/languages/language-registry.ts`)
**Role:** Central repository of all language definitions

**Interface:**
```typescript
interface LanguageDefinition {
    id: string;                    // Unique identifier
    name: string;                  // Display name
    monacoId: string;              // Monaco language ID
    extensions: string[];          // File extensions
    category: LanguageCategory;    // Grouping
    executable: boolean;           // Can it run?
    executionEnv?: ExecutionEnvironment;
    icon?: string;                 // UI icon suggestion
    description: string;
    useCases: string[];
    aiKeywords: string[];          // For AI context
    ecosystem?: string[];          // Common libraries
}
```

**Functions:**
- `getLanguageById(id: string)`: Lookup by ID
- `getLanguageByExtension(ext: string)`: Auto-detection
- `getExecutableLanguages()`: Filter executable languages
- `getAllCategories()`: Get categories for grouping

#### 2. Language Utilities (`lib/languages/utils.ts`)
**Role:** Helper functions for language operations

**Key Functions:**
```typescript
detectLanguageFromFilename(filename: string): LanguageDefinition | undefined
getMonacoLanguageId(languageId: string): string
canExecuteLanguage(languageId: string): boolean
formatLanguageForSelector(lang: LanguageDefinition): {...}
```

#### 3. Monaco Integration (`lib/languages/monaco-languages.ts`)
**Role:** Register languages with Monaco Editor

**Process:**
1. Called during `handleBefore Mount` (before editor loads)
2. Iterates through `LANGUAGE_REGISTRY`
3. Registers each language with Monaco
4. Configures language-specific features (TypeScript compiler options, JSON schemas, etc.)

**Code:**
```typescript
export function initializeMonacoLanguages(monaco: Monaco): void {
    registerLanguages(monaco);          // Register all languages
    configureLanguageFeatures(monaco);  // Configure TS, JSON, etc.
}
```

---

## AI Orchestration Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      USER REQUEST                            │
│ "Explain this Python code" + selected code                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                 LANGUAGE CONTEXT LAYER                       │
│                                                              │
│  1. Detect language (from file extension or manual select)  │
│  2. Retrieve LanguageDefinition from registry               │
│  3. Extract AI keywords and ecosystem info                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              PROMPT ORCHESTRATION LAYER                      │
│         (lib/ai/prompts/language-templates.ts)               │
│                                                              │
│  buildLanguageAwarePrompt({                                  │
│      language: LanguageDefinition,                           │
│      task: 'explain' | 'generate' | 'refactor' | ...,       │
│      userPrompt: string,                                     │
│      code?: string,                                          │
│      errorMessage?: string,                                  │
│  })                                                          │
│                                                              │
│  Returns:                                                    │
│  {                                                           │
│      systemPrompt: string,   // Base + Language-specific    │
│      userPrompt: string      // Task + User input + Code    │
│  }                                                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      AI SERVICE                              │
│              (lib/ai/ai-service.ts)                          │
│                                                              │
│  • Manages model adapters (Ollama, OpenAI, Anthropic)       │
│  • Routes requests to selected model                        │
│  • Handles streaming responses                              │
│  • Error handling and retry logic                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   OLLAMA ADAPTER                             │
│          (lib/ai/adapters/ollama-adapter.ts)                 │
│                                                              │
│  • Connects to http://localhost:11434                       │
│  • POST /api/generate                                        │
│  • Streams response chunks                                  │
│  • Parses and aggregates response                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    OLLAMA (LOCAL)                            │
│                                                              │
│  Model: llama3:latest                                        │
│                                                              │
│  Input:                                                      │
│  - System Prompt: "You are an expert... [Python context]"   │
│  - User Prompt: "Explain this code: [code]"                 │
│                                                              │
│  Output:                                                     │
│  - Language-aware explanation                               │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      RESPONSE                                │
│                                                              │
│  - Formatted explanation                                     │
│  - Follows language conventions                             │
│  - Mentions Python-specific concepts                        │
│  - Suggests improvements based on PEP8                      │
└─────────────────────────────────────────────────────────────┘
```

### Components

#### 1. Language Templates (`lib/ai/prompts/language-templates.ts`)
**Role:** Define system prompts and task instructions per language

**Key Exports:**
```typescript
// Base prompt for all languages
const BASE_SYSTEM_PROMPT: string

// Language-specific augmentations
const LANGUAGE_SPECIFIC_PROMPTS: Record<string, string>

// Functions
getLanguageSystemPrompt(language: LanguageDefinition): string
buildLanguageAwarePrompt(...): { systemPrompt, userPrompt }
```

**Example Prompt Construction (Python):**
```
SYSTEM PROMPT:
--------------
You are an expert programming assistant...
[Base principles: clean code, best practices, no hallucinations]

Language Context: Python 3
- Follow PEP 8 style guide strictly
- Use type hints for function signatures
- Write docstrings (Google or NumPy style)
- Prefer list comprehensions when readable
- Use context managers (with statement)
...

USER PROMPT:
-----------
Refactor this Python code to improve readability...

Code:
```python
def f(n):
 if n<2:return n
 return f(n-1)+f(n-2)
```

Task: Preserve functionality, improve naming, add documentation
```

#### 2. AI Service (`lib/ai/ai-service.ts`)
**Role:** Model-agnostic request router

**Responsibilities:**
- Register model adapters
- Maintain default model selection
- Route `AIRequest` to appropriate adapter
- Aggregate streaming responses
- Handle errors

**Interface:**
```typescript
class AIService {
    registerAdapter(adapter: IAIModelAdapter): void
    sendRequest(request: AIRequest): Promise<AIResponseNew>
    explainCode(code, context, modelId?): Promise<AIResponseNew>
    generateCode(description, context, modelId?): Promise<AIResponseNew>
    refactorCode(code, instructions, context, modelId?): Promise<AIResponseNew>
    fixCode(code, error, context, modelId?): Promise<AIResponseNew>
}
```

#### 3. Ollama Adapter (`lib/ai/adapters/ollama-adapter.ts`)
**Role:** Interface with local Ollama instance

**Implementation:**
- HTTP client to `localhost:11434/api/generate`
- Detects available models via `/api/tags`
- Handles streaming responses (line-by-line JSON)
- Validates model availability

---

## Data Flow

### Complete Request Flow (Example: "Refactor Python Code")

```
1.  USER INTERACTION
    ↓
    User selects Python code
    Clicks "Refactor" in AI panel
    
2.  LANGUAGE DETECTION
    ↓
    File extension: .py
    Language Registry → Python Definition retrieved
    
3.  CONTEXT BUILDING
    ↓
    AIContext = {
        language: 'python',
        selectedCode: "def f(n):...",
        fileContent: "...",
        filePath: "fibonacci.py",
    }
    
4.  PROMPT CONSTRUCTION
    ↓
    buildLanguageAwarePrompt({
        language: pythonDefinition,
        task: 'refactor',
        userPrompt: "Improve this code",
        code: selectedCode,
    })
    
    Result:
    {
        systemPrompt: "You are an expert... [Python context: PEP8, type hints, ...]",
        userPrompt: "Refactor this Python code... [code] ..."
    }
    
5.  AI REQUEST
    ↓
    AIService.refactorCode(code, "Improve", context, 'llama3')
    ↓
    Looks up 'llama3' adapter
    ↓
    Calls ollamaAdapter.sendRequest(...)
    
6.  OLLAMA CALL
    ↓
    POST http://localhost:11434/api/generate
    Body: {
        model: 'llama3:latest',
        prompt: systemPrompt + userPrompt,
        stream: true,
    }
    
7.  STREAMING RESPONSE
    ↓
    Ollama returns chunks:
    {"response": "Here's"}
    {"response": " the"}
    {"response": " refactored"}
    {"response": " code:\n\n```python\n"}
    ...
    
8.  AGGREGATION
    ↓
    Adapter aggregates chunks into full response
    
9.  UI UPDATE
    ↓
    AI Panel displays refactored code:
    ```python
    def fibonacci(n: int) -> int:
        """
        Calculate Fibonacci number recursively.
        
        Args:
            n: Position in Fibonacci sequence
            
        Returns:
            Fibonacci number at position n
        """
        if n < 2:
            return n
        return fibonacci(n - 1) + fibonacci(n - 2)
    ```
```

---

## Component Interaction

### Editor ↔ Language System

```typescript
// During editor mount
handleBeforeMount(monaco: Monaco) {
    // Register all languages with Monaco
    initializeMonacoLanguages(monaco);
}

// When file is opened/created
const language = detectLanguageFromFilename('test.py');
const monacoId = getMonacoLanguageId(language.id);  // 'python'
editor.setModelLanguage(model, monacoId);
```

### Language System ↔ AI System

```typescript
// In AI component
const { activeFileId, files } = useWorkspaceStore();
const file = files.find(f => f.fileId === activeFileId);
const language = getLanguageByExtension(file.extension);

const { systemPrompt, userPrompt } = buildLanguageAwarePrompt({
    language,
    task:'explain',
    userPrompt: userInput,
    code: selectedCode,
});

const response = await aiService.sendRequest({
    capability: 'code-explain',
    prompt: userPrompt,
    context: { systemPrompt, ... },
    modelId: 'llama3',
});
```

### AI Service ↔ Adapters

```typescript
// Service
async sendRequest(request: AIRequest): Promise<AIResponseNew> {
    const adapter = this.adapters.get(request.modelId);
    if (!adapter) throw new Error('Model not available');
    
    return await adapter.sendRequest(request);
}

// Ollama Adapter
async sendRequest(request: AIRequest): Promise<AIResponseNew> {
    const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        body: JSON.stringify({
            model: this.modelName,
            prompt: request.context.systemPrompt + '\n\n' + request.prompt,
            stream: true,
        }),
    });
    
    // Stream and aggregate
    return aggregatedResponse;
}
```

---

## Extension Points

### 1. Adding a New Language
**Where:** `lib/languages/language-registry.ts`
**How:** Add entry to `LANGUAGE_REGISTRY` array
**Impact:** Automatic propagation to Monaco, AI, UI

 ### 2. Adding a New AI Prompt Template
**Where:** `lib/ai/prompts/language-templates.ts`
**How:** Add entry to `LANGUAGE_SPECIFIC_PROMPTS`
**Impact:** AI immediately becomes aware of new language patterns

### 3. Adding a New AI Model Provider
**Where:** `lib/ai/adapters/`
**How:** Create new adapter implementing `IAIModelAdapter`
**Example:** `gemini-adapter.ts`, `claude-adapter.ts`
**Impact:** New models appear in model selector

### 4. Adding Execution Support
**Where:** Backend execution service
**How:** Implement executor for language's runtime
**Impact:** Language becomes executable

---

## Design Decisions

### Why Monaco Editor?
- **Production-grade:** Powers VS Code
- **40+ languages:** Built-in support for most languages
- **Performance:** Handles large files efficiently
- **Extensible:** Easy to add custom features

### Why Ollama over Cloud AI?
- **Privacy:** Code never leaves user's machine
- **Cost:** Free, unlimited usage
- **Speed:** No network latency
- **Offline:** Works without internet
- **Flexibility:** Multiple model options

**Note:** Cloud AI (OpenAI, Anthropic) still supported as alternatives.

### Why TypeScript?
- **Type safety:** Catch errors at compile time
- **IDE support:** Better autocomplete and refactoring
- **Documentation:** Types serve as inline docs
- **Scalability:** Easier to maintain large codebase

### Why Zustand for State?
- **Simple:** Less boilerplate than Redux
- **Performant:** Minimal re-renders
- **TypeScript-friendly:** Excellent type inference
- **Modular:** Easy to split stores

---

## Conclusion

Nexus achieves universal language support through:
1. **Centralized Registry:** Single source of truth
2. **Monaco Integration:** Automatic syntax highlighting
3. **Prompt Orchestration:** Language-aware AI
4. **Graceful Degradation:** Works even when components fail

This architecture is:
- **Scalable:** Add languages without touching UI
- **Maintainable:** Clear separation of concerns
- **Extensible:** Well-defined extension points
- **User-Friendly:** Professional UX with clear feedback

---

**Nexus** - Built by Kavix28  
Universal AI-Powered Collaborative IDE
