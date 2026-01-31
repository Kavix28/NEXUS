# Nexus - Universal Language Support Guide

**Author:** Kavix28  
**Project:** Nexus - Universal AI-Powered Collaborative IDE  
**GitHub:** https://github.com/Kavix28

---

## Overview

Nexus supports **40+ programming languages** out of the box, making it a true universal coding platform. This document explains what languages are supported, their capabilities, and how the system works.

---

## Supported Languages

### 🌐 Web Development

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **HTML** | `.html`, `.htm` | ❌ | Standard markup language for web pages |
| **CSS** | `.css` | ❌ | Styling language for web pages |
| **SCSS** | `.scss` | ❌ | CSS preprocessor with variables and nesting |
| **JavaScript** | `.js`, `.mjs`, `.cjs` | ✅ (Node.js) | The language of the web |
| **TypeScript** | `.ts` | ✅ (Node.js) | JavaScript with static typing |
| **TypeScript React** | `.tsx` | ✅ (Node.js) | TypeScript with JSX for React |
| **JavaScript React** | `.jsx` | ✅ (Node.js) | JavaScript with JSX for React |

### 🖥️ Backend & Server

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **Python** | `.py`, `.pyw` | ✅ (Python) | Versatile, readable language for backends and data science |
| **Java** | `.java` | ❌ | Enterprise-grade OOP language |
| **Go** | `.go` | ❌ | Fast, concurrent language for microservices |
| **Rust** | `.rs` | ❌ | Memory-safe systems programming language |
| **PHP** | `.php` | ❌ | Server-side scripting for web development |
| **Ruby** | `.rb` | ❌ | Elegant, productive programming language |

### ⚙️ Systems Programming

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **C** | `.c`, `.h` | ❌ | Low-level procedural language |
| **C++** | `.cpp`, `.cc`, `.hpp` | ❌ | High-performance OOP systems language |
| **C#** | `.cs` | ❌ | Modern language for .NET and Unity |
| **Zig** | `.zig` | ❌ | Modern alternative to C |

### 📊 Data Science & AI

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **R** | `.r`, `.R` | ❌ | Statistical computing and graphics |
| **Julia** | `.jl` | ❌ | High-performance scientific computing |

### 📱 Mobile Development

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **Kotlin** | `.kt`, `.kts` | ❌ | Modern language for Android |
| **Swift** | `.swift` | ❌ | Apple's language for iOS and macOS |

### 🔧 Scripting & Automation

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **Bash** | `.sh`, `.bash` | ❌ | Unix shell scripting |
| **PowerShell** | `.ps1`, `.psm1` | ❌ | Windows automation and management|

### 📄 Configuration & Data

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **JSON** | `.json` | ❌ | Lightweight data interchange format |
| **YAML** | `.yaml`, `.yml` | ❌ | Human-readable data serialization |
| **TOML** | `.toml` | ❌ | Configuration file format |
| **XML** | `.xml` | ❌ | Extensible markup language |
| **Dockerfile** | `Dockerfile` | ❌ | Docker image build instructions |
| **SQL** | `.sql` | ❌ | Database query language |

### 📝 Markup & Documentation

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **Markdown** | `.md`, `.markdown` | ❌ | Lightweight markup for documentation |
| **LaTeX** | `.tex`, `.latex` | ❌ | Professional typesetting system |

### 🎓 Academic & Research

| Language | Extensions | Execute | Description |
|----------|------------|---------|-------------|
| **MATLAB** | `.m` | ❌ | Numerical computing for engineering |
| **Haskell** | `.hs` | ❌ | Pure functional programming |
| **Scala** | `.scala`, `.sc` | ❌ | Multi-paradigm JVM language |
| **Lisp** | `.lisp`, `.lsp`, `.cl` | ❌ | Historical AI language |

---

## Language Capabilities

### Execution Support

**Currently Executable:**
- JavaScript (Node.js)
- TypeScript (ts-node / Node.js)
- TypeScript React (.tsx via ts-node)
- JavaScript React (.jsx via Node.js)
- Python (Python interpreter)

**Non-Executable Languages:**
- All markup languages (HTML, CSS, Markdown, LaTeX)
- Configuration languages (JSON, YAML, TOML, XML)
- Compiled languages without integrated compiler (C, C++, Java, Rust, Go, etc.)

**Why aren't all languages executable?**
- Some languages require compilation (C, C++, Rust, Go, Java)
- Some are markup/config only (HTML, CSS, JSON, YAML)
- Nexus focuses on real-time collaboration - compiled languages would require complex build systems
- Future versions may integrate Docker containers for compiled language execution

---

## How It Works

### Architecture

```
┌─────────────────────────────────────────┐
│      Language Registry                   │
│  (Single Source of Truth)                │
│  - All language metadata                 │
│  - Execution capabilities                │
│  - Monaco IDs                            │
│  - File extensions                       │
│  - AI context keywords                   │
└──────────────┬──────────────────────────┘
               │
      ┌────────┴────────┐
      │                 │
      ▼                 ▼
┌─────────────┐  ┌─────────────┐
│   Monaco    │  │  AI Prompt  │
│ Registration│  │ Orchestration│
│             │  │              │
│ - Syntax    │  │ - Language   │
│   Highlighting │ │   aware     │
│ - Autocomplete│  │ - Context    │
│ - Validation │  │   injection  │
└─────────────┘  └─────────────┘
```

### Language Detection

1. **Automatic Detection:** When you create or open a file, Nexus detects the language from the file extension
2. **Manual Override:** You can manually change the language using the language selector
3. **Monaco Integration:** The detected language is mapped to Monaco Editor's language ID for syntax highlighting

### AI Integration

The AI system (powered by Ollama) receives **language-specific context** for every request:
- Language-specific best practices (PEP8 for Python, SOLID for Java, etc.)
- Idioms and common patterns
- Style guide rules
- Common pitfalls to avoid

**Example:** When working with Python, the AI knows to:
- Follow PEP8
- Use type hints
- Write docstrings
- Prefer list comprehensions
- Use context managers

This happens through **prompt engineering**, NOT model training.

---

## Adding New Languages

To add a new language to Nexus:

1. **Update Language Registry** (`lib/languages/language-registry.ts`):
   ```typescript
   {
       id: 'fortran',
       name: 'Fortran',
       monacoId: 'fortran',
       extensions: ['f', 'f90', 'f95'],
       category: LanguageCategory.ACADEMIC,
       executable: false,
       icon: 'Calculator',
       description: 'Scientific computing language',
       useCases: ['Numerical analysis', 'HPC', 'Scientific computing'],
       aiKeywords: ['arrays', 'linear algebra', 'fortran 90', 'scientific'],
       ecosystem: ['OpenMP', 'MPI'],
   }
   ```

2. **Add AI Prompt Template** (optional, `lib/ai/prompts/language-templates.ts`):
   ```typescript
   fortran: `
   Language Context: Fortran
   - Use modern Fortran 90/95/2003 features
   - Leverage array operations
   - Use modules for code organization
   - Follow scientific computing best practices
   `,
   ```

3. **Done!** The system automatically:
   - Registers the language with Monaco
   - Adds it to language selectors
   - Enables syntax highlighting
   - Makes AI language-aware

---

## Limitations & Future Plans

### Current Limitations

1. **Execution:** Only Node.js and Python-based languages can be executed directly
2. **LSP Support:** No Language Server Protocol integration yet (no advanced autocomplete)
3. **Linting:** No real-time linting for most languages
4. **Formatting:** No built-in code formatters (Prettier, Black, etc.)

### Future Enhancements

- [ ] Docker-based execution for compiled languages
- [ ] Language Server Protocol (LSP) integration
- [ ] Built-in formatters (Prettier, Black, gofmt, rustfmt)
- [ ] Language-specific linters (ESLint, Pylint, Clippy)
- [ ] Syntax validation before execution
- [ ] Multi-language project templates
- [ ] Language-specific debugging support

---

## FAQ

**Q: Why doesn't my C++ code run?**  
A: C++ requires compilation. Nexus currently only supports interpreted languages (JavaScript, Python) and JIT languages running on Node.js.

**Q: Can I use the AI with non-executable languages?**  
A: Yes! The AI works with ALL languages. You can ask it to explain, generate, refactor, or document code in any supported language.

**Q: How do I switch languages?**  
A: Use the language selector in the status bar (bottom-right) or manually change the file extension.

**Q: Does Nexus support language X?**  
A: Check the tables above. If it's not listed, you can easily add it following the "Adding New Languages" guide.

**Q: Will adding more languages slow down the editor?**  
A: No. Monaco lazy-loads language features. Only the languages you actively use are loaded into memory.

---

## Statistics

- **Total Supported Languages:** 40+
- **Executable Languages:** 7 (JavaScript, TypeScript, Python, and their variants)
- **Language Categories:** 9
- **Total File Extensions:** 60+

---

**Nexus** - Built by Kavix28  
Universal AI-Powered Collaborative IDE
