# Nexus - AI Integration Architecture

**Author:** Kavix28  
**Project:** Nexus - Universal AI-Powered IDE  
**Date:** January 30, 2026

---

## Executive Summary

Nexus integrates **Ollama** (local AI models) to provide **language-aware coding assistance**. This document explains how the AI system works, how we achieve language awareness through **prompt engineering** (not model training), and how to configure and extend the system.

---

## Core Principle: Prompt Engineering, Not Training

**Important:** We do NOT train or fine-tune Ollama models. Instead, we use **prompt orchestration** to make existing models language-intelligent.

### Why Prompt Engineering?

1. **Practical:** Retraining LLMs requires massive compute resources and datasets
2. **Effective:** Modern LLMs (like Llama3) respond well to system prompts
3. **Flexible:** Prompts can be updated instantly without retraining
4. **Maintainable:** Easier to debug and improve than model weights

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    USER REQUEST                          │
│      "Refactor this Python function"                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              LANGUAGE DETECTOR                          │
│    Identifies: Python (.py file)                        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│           PROMPT ORCHESTRATION LAYER                    │
│                                                          │
│  ┌────────────────────────────────────────────┐         │
│  │  Base System Prompt                        │         │
│  │  - Role: Expert programming assistant      │         │
│  │  - Principles: Clean code, best practices  │         │
│  └────────────────────────────────────────────┘         │
│                     +                                    │
│  ┌────────────────────────────────────────────┐         │
│  │  Language-Specific Augmentation            │         │
│  │  (Python)                                  │         │
│  │  - PEP8 style guide                        │         │
│  │  - Type hints                              │         │
│  │  - Docstrings                              │         │
│  │  - Pythonic idioms                         │         │
│  │  - Common libraries (NumPy, Pandas)        │         │
│  └────────────────────────────────────────────┘         │
│                     +                                    │
│  ┌────────────────────────────────────────────┐         │
│  │  Task-Specific Instructions                │         │
│  │  - Task: Refactor                          │         │
│  │  - Focus: Readability, maintainability     │         │
│  │  - Include code context                    │         │
│  └────────────────────────────────────────────┘         │
│                                                          │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  AI SERVICE                              │
│         (Model-Agnostic Request Router)                 │
│                                                          │
│  • Manages model adapters (Ollama, OpenAI, Anthropic)   │
│  • Routes requests to selected model                    │
│  • Handles responses                                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              OLLAMA ADAPTER                              │
│                                                          │
│  • Connects to local Ollama instance                    │
│  • Default: http://localhost:11434                      │
│  • Supports: llama3, phi, codellama, mistral, etc.      │
│  • Streams responses back                               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                 OLLAMA (Local)                           │
│                                                          │
│  • Model: llama3:latest                                 │
│  • Receives: System prompt + User prompt                │
│  • Generates: Language-aware response                   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                    RESPONSE                              │
│                                                          │
│  • Code explanation (if "explain")                      │
│  • Refactored code           (if "refactor")                   │
│  • Fixed code (if "fix")                                │
│  • Documentation (if "document")                        │
│                                                          │
│  ✅ Idiomatic Python                                    │
│  ✅ PEP8 compliant                                      │
│  ✅ Type hints included                                 │
│  ✅ Docstring added                                     │
└─────────────────────────────────────────────────────────┘
```

---

## System Components

### 1. Language Registry (`lib/languages/language-registry.ts`)

Stores metadata for each language, including:
```typescript
{
    id: 'python',
    name: 'Python',
    aiKeywords: ['PEP8', 'duck typing', 'pythonic', 'list comprehensions'],
    ecosystem: ['Django', 'Flask', 'NumPy', 'Pandas'],
    // ...
}
```

These `aiKeywords` and `ecosystem` fields inform the AI about language-specific context.

### 2. Prompt Templates (`lib/ai/prompts/language-templates.ts`)

Defines system prompts for each language:

**Base System Prompt** (all languages):
```
You are an expert programming assistant integrated into Nexus IDE.
Provide concise, accurate, and idiomatic code.
Follow language-specific best practices.
Never hallucinate APIs.
```

**Python-Specific Augmentation**:
```
Language Context: Python 3
- Follow PEP 8 style guide strictly
- Use type hints for function signatures
- Write docstrings (Google or NumPy style)
- Prefer list comprehensions when readable
- Use context managers (with statement)
- Follow Pythonic idioms (duck typing, EAFP)
```

### 3. Prompt Builder (`lib/ai/prompts/language-templates.ts ` - function `buildLanguageAwarePrompt`)

Combines:
1. Base system prompt
2. Language-specific augmentation
3. Task instructions (explain, generate, refactor, fix, document)
4. User's actual request
5. Code context (if provided)

**Example Output:**
```
System Prompt:
You are an expert programming assistant...
[Base principles]

Language Context: Python 3
- Follow PEP 8...
[Python-specific rules]

User Prompt:
Refactor this Python code to improve readability...
[Task-specific instructions]
[User's code]
```

### 4. AI Service (`lib/ai/ai-service.ts`)

- Model-agnostic interface
- Manages adapters (Ollama, OpenAI, Anthropic)
- Routes requests
- Handles responses

### 5. Ollama Adapter (`lib/ai/adapters/ollama-adapter.ts`)

- Connects to local Ollama instance
- Sends HTTP requests to `http://localhost:11434/api/generate`
- Supports all Ollama models (llama3, phi, codellama, etc.)

---

## Supported AI Models

### Ollama (Local - Recommended)

| Model | Size | Speed | Code Quality | Notes |
|-------|------|-------|--------------|--------|
| **llama3** | 4.7GB | Fast | Excellent | **Default** - Best all-around |
| **phi** | 1.6GB | Very Fast | Good | Lightweight, good for quick tasks |
| **codellama** | 3.8GB | Fast | Excellent | Specialized for code |
| **mistral** | 4.1GB | Fast | Very Good | Alternative to llama3 |

### Cloud Models (Optional)

| Provider | Model | Notes |
|----------|-------|-------|
| **OpenAI** | GPT-4, GPT-3.5 | Requires API key in `.env.local` |
| **Anthropic** | Claude 3 (Opus, Sonnet, Haiku) | Requires API key |

---

## Setup & Configuration

### Installing Ollama

1. **Download Ollama:**
   - Visit: https://ollama.ai
   - Download for your OS (Windows, macOS, Linux)

2. **Install Models:**
   ```bash
   ollama pull llama3
   ollama pull phi
   ```

3. **Start Ollama:**
   ```bash
   ollama serve
   ```
   (Runs on `http://localhost:11434`)

4. **Verify:**
   - Nexus will auto-detect running Ollama models
   - Check AI panel for available models

### Environment Variables (Optional)

Create `.env.local` in `apps/client/`:

```env
# Ollama (local)
NEXT_PUBLIC_OLLAMA_URL=http://localhost:11434

# OpenAI (cloud, optional)
NEXT_PUBLIC_OPENAI_API_KEY=sk-...

# Anthropic (cloud, optional)
NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...
```

---

## AI Capabilities by Task

### 1. **Explain Code**
- Describes what code does
- Explains algorithms and logic
- Highlights language-specific patterns

**Example:**
```typescript
// Input: Python function
def fib(n):
    return n if n < 2 else fib(n-1) + fib(n-2)

// AI Output (language-aware):
"This is a recursive Fibonacci implementation. 
Note: This is inefficient (O(2^n)). In production Python,
use memoization with @lru_cache or dynamic programming."
```

### 2. **Generate Code**
- Creates code from natural language description
- Follows language best practices
- Includes error handling

### 3. **Refactor Code**
- Improves readability and maintainability
- Applies language-specific patterns
- Preserves functionality

### 4. **Fix Code**
- Diagnoses errors
- Provides corrected code
- Explains the fix

### 5. **Document Code**
- Adds comments and docstrings
- Follows language documentation standards
- Includes usage examples

---

## How Language Awareness is Achieved

### Example: Python vs. JavaScript

**Same Task:** "Generate a function to fetch data from an API"

**Python Output:**
```python
import requests
from typing import Dict, Any

def fetch_data(url: str) -> Dict[str, Any]:
    """
    Fetch data from an API endpoint.
    
    Args:
        url: The API endpoint URL
        
    Returns:
        Parsed JSON response
        
    Raises:
        requests.RequestException: If request fails
    """
    response = requests.get(url)
    response.raise_for_status()
    return response.json()
```

**Why Python-like?**
- Type hints (`str`, `Dict[str, Any]`)
- Google-style docstring
- Uses `requests` (standard Python library)
- Follows PEP8

**JavaScript Output:**
```javascript
/**
 * Fetch data from an API endpoint
 * @param {string} url - The API endpoint URL
 * @returns {Promise<object>} Parsed JSON response
 * @throws {Error} If fetch fails
 */
async function fetchData(url) {
    const response = await fetch(url);
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
}
```

**Why JavaScript-like?**
- Uses `async/await` (modern JS pattern)
- JSDoc comments
- Uses native `fetch` API
- Error handling with `response.ok`

**The Difference:** System prompts told the AI about PEP8 for Python and async patterns for JavaScript.

---

## Performance & Optimization

### Response Time

| Model | Typical Response Time |
|-------|----------------------|
| llama3 (local) | 2-5 seconds |
| phi (local) | 1-3 seconds |
| GPT-4 (cloud) | 3-6 seconds |
| Claude 3 (cloud) | 2-4 seconds |

### Optimization Tips

1. **Use Phi for quick tasks** (explanations, small refactorings)
2. **Use Llama3 for complex tasks** (large refactorings, debugging)
3. **Cache responses** (future enhancement)
4. **Stream responses** (already implemented)

---

## Extending the System

### Adding a New Language Prompt

1. Open `lib/ai/prompts/language-templates.ts`
2. Add entry to `LANGUAGE_SPECIFIC_PROMPTS`:
   ```typescript
   elixir: `
   Language Context: Elixir
   - Use pattern matching extensively
   - Embrace immutability
   - Follow OTP principles
   - Use pipe operator |>
   - Write clear function documentation
   `,
   ```

3. Done! AI will now be Elixir-aware.

### Adding a New AI Provider

See `lib/ai/adapters/` for examples. Implement `IAIModelAdapter` interface.

---

## Troubleshooting

### AI not working?

1. **Check Ollama is running:**
   ```bash
   curl http://localhost:11434/api/tags
   ```

2. **Check models are installed:**
   ```bash
   ollama list
   ```

3. **Check browser console** for errors

### AI responses are generic?

- Ensure language is properly detected (check status bar)
- Check that prompt templates exist for your language
- Try llama3 instead of smaller models

### Slow responses?

- Use smaller model (phi instead of llama3)
- Check CPU/GPU usage (Ollama is compute-intensive)
- Consider cloud models (GPT-3.5 is faster than local models)

---

## Future Enhancements

- [ ] Response caching
- [ ] Multi-turn conversations (chat history)
- [ ] Code diff visualization
- [ ] Language-specific code templates
- [ ] Fine-tuned Ollama models for Nexus
- [ ] Offline mode with embedded models

---

**Nexus** - Built by Kavix28  
Universal AI-Powered Collaborative IDE
