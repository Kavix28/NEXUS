# Nexus Universal Programming Platform - Implementation Plan

**Author:** Kavix28  
**Project:** Nexus - Universal AI-Powered Collaborative IDE  
**Date:** January 30, 2026

## Executive Summary

This document outlines the complete architectural transformation of Nexus from a limited-language IDE into a **universal programming platform** with language-aware AI assistance powered by Ollama.

## Core Objectives

### 1. Universal Language Support
- Support 40+ programming languages
- Scalable, registry-based architecture
- Proper Monaco Editor integration
- Language-specific syntax highlighting, formatting, and features

### 2. Language-Aware AI (Ollama-based)
- Dynamic prompt conditioning per language
- Language-specific best practices and idioms
- Context-aware code generation and refactoring
- No model training - pure prompt engineering

### 3. Branding & UX Fixes
- Fix missing Nexus logo across all components
- Professional IDE-like experience
- Clear language and model selectors
- Graceful fallbacks and error handling

### 4. Documentation & Verification
- Complete architecture documentation
- Language support guide
- AI integration guide
- Testing and verification procedures

---

## Implementation Phases

### **Phase 1: Language Registry System** ✅
**Goal:** Create a centralized, scalable language configuration system

#### 1.1 Language Registry (`lib/languages/language-registry.ts`)
- Define `LanguageDefinition` interface
- Map languages to Monaco IDs, file extensions, capabilities
- Categorize: executable vs. non-executable
- Include metadata: display name, icon suggestions, execution environment

#### 1.2 Monaco Language Registration (`lib/languages/monaco-languages.ts`)
- Auto-register all languages with Monaco on app initialization
- Configure syntax highlighting
- Set up language-specific features (autocompletion, formatting)

#### 1.3 Language Utilities (`lib/languages/utils.ts`)
- Language detection from file extension
- Language validation
- Capability checking (can execute?can format? etc.)

---

### **Phase 2: AI Prompt Orchestration Layer** ✅
**Goal:** Make AI language-aware through intelligent prompt engineering

#### 2.1 Language Prompt Templates (`lib/ai/prompts/language-templates.ts`)
- System prompts for each language category
- Include: syntax rules, idioms, common patterns, linting standards
- Examples:
  - Python → PEP8, type hints, docstrings
  - Java → OOP, design patterns, strong typing
  - JavaScript → async/await, ES6+, modern practices
  - C/C++ → Memory safety, pointer safety, compilation

#### 2.2 Prompt Builder (`lib/ai/prompts/prompt-builder.ts`)
- Dynamically construct prompts based on:
  - Language
  - Task (explain, generate, refactor, fix, document)
  - User context (selected code, error messages)
- Inject language-specific expertise into every request

#### 2.3 AI Context Enrichment (`lib/ai/context-enricher.ts`)
- Enhance `AIContext` with language metadata
- Include language version, common libraries, frameworks
- Add execution environment info when relevant

#### 2.4 Update AI Service (`lib/ai/ai-service.ts`)
- Integrate prompt orchestration
- Route requests through language-aware prompt builder
- Maintain existing adapter pattern

---

### **Phase 3: Logo & Asset Fixes** ✅
**Goal:** Fix missing Nexus branding across the application

#### 3.1 Rename Logo File
- Rename`codex-logo.svg` → `nexus-logo.svg`
- Or update all references to use `codex-logo.svg` consistently

#### 3.2 Audit Logo References
- Terminal welcome message  
- About dialog
- Share dialog
- Landing page
- Toolbar (add if missing)
- Favicon

#### 3.3 Add Nexus Logo to Toolbar
- Display logo in desktop menu
- Ensure dark mode compatibility
- Link to home/about

---

### **Phase 4: Language Selector & UI Enhancements** ✅
**Goal:** Make language switching visible and intuitive

#### 4.1 Enhanced Language Selector Component
- Searchable dropdown with all supported languages
- Group by category (Web, Backend, Systems, Data Science, etc.)
- Show execution capability indicator
- Remember user preference per file

#### 4.2 AI Model Selector Component
- Display available Ollama models
- Show model status (available/unavailable)
- Indicate default model
- Allow per-session model switching

#### 4.3 Status Bar Enhancements
- Show current language clearly
- Show active AI model
- Indicate readiness (Ollama connected / disconnected)

#### 4.4 Error Handling & Feedback
- Clear messages when language isn't executable
- Fallback UI when Ollama is offline
- Suggest actions (e.g., "Start Ollama to enable AI features")

---

### **Phase 5: Code Execution Enhancements** ✅
**Goal:** Support execution for runnable languages

#### 5.1 Execution Capability Registry
- Define which languages are executable
- Map to execution environments (Node, Python, etc.)
- Handle non-executable languages gracefully

#### 5.2 Language-Specific Execution Logic
- Abstract execution per language
- Support common runtimes
- Provide clear error messages for unsupported languages

---

### **Phase 6: Documentation** ✅
**Goal:** Complete, production-ready documentation

#### 6.1 Architecture Guide (`NEXUS_MULTI_LANGUAGE_ARCHITECTURE.md`)
- System overview
- Language registry design
- AI prompt orchestration design
- Data flow diagrams

#### 6.2 Language Support Guide (`NEXUS_LANGUAGE_SUPPORT.md`)
- All supported languages
- Execution capabilities
- How to add new languages
- Limitations and future plans

#### 6.3 AI Integration Guide (`NEXUS_AI_INTEGRATION.md`)
- How Ollama is integrated
- Language-aware prompt engineering
- Model selection and configuration
- Performance tuning

 #### 6.4 Verification Checklist (`NEXUS_VERIFICATION_CHECKLIST.md`)
- How to test language switching
- How to verify AI per language
- Logo rendering checks
- E2E testing procedures

---

## Technical Decisions

### Why Registry Pattern?
- **Scalability:** Add new languages by extending registry, not modifying components
- **Maintainability:** Single source of truth for language metadata
- **Testability:** Easy to mock and test language configurations

### Why Prompt Engineering Over Model Training?
- **Practical:** We cannot retrain Ollama models
- **Effective:** Modern LLMs respond well to system prompts
- **Flexible:** Prompts can be updated without model changes
- **Fast:** No training pipeline needed

### Why Not Hardcode Language Logic?
- **Anti-pattern:** Leads to unmaintainable if/else chains
- **Fragile:** Difficult to extend
- **Violates SOLID:** Single Responsibility and Open/Closed principles

---

## Success Criteria

✅ **Language Support:**
- User can create files in 40+ languages
- Monaco provides proper syntax highlighting for all
- Language selector is prominent and intuitive

✅ **AI Integration:**
- AI provides language-specific advice (not generic)
- AI adjusts tone and idioms per language
- AI generates idiomatic code per language
- Works seamlessly with Ollama (llama3, phi, etc.)

✅ **Branding:**
- Nexus logo visible in toolbar, terminal, about, favicon
- Dark mode compatible
- Professional appearance

✅ **UX:**
- Clear feedback for non-executable languages
- Graceful AI offline message
- Professional, VS Code-like experience
- No hidden magic

✅ **Documentation:**
- Architecture is fully documented
- Language support is clearly explained
- AI integration is transparent
- Verification procedures exist

---

## Timeline

1. **Language Registry:** ~2 hours
2. **AI Prompt Orchestration:** ~3 hours
3. **Logo Fixes:** ~30 minutes
4. **UI Enhancements:** ~2 hours
5. **Execution Enhancements:** ~1 hour
6. **Documentation:** ~2 hours

**Total:** ~10-12 hours

---

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Breaking existing functionality | Maintain backward compatibility, add features incrementally |
| Ollama not installed | Provide clear setup instructions, graceful fallback |
| Monaco performance with many languages | Lazy load language features, optimize registration |
| Prompt templates too generic | Iterate based on testing, refine per language |

---

## Future Enhancements

- Language-specific linting integration
- Code formatters (Prettier, Black, gofmt, etc.)
- Language server protocol (LSP) support for advanced features
- Custom execution environments (Docker containers)
- Syntax check before execution
- Multi-language project templates

---

**Prepared by:** Kavix28  
**GitHub:** https://github.com/Kavix28  
**Project:** Nexus - Universal AI-Powered IDE
