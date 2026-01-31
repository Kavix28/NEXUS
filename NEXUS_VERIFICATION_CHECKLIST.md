# Nexus - Verification & Testing Checklist

**Author:** Kavix28  
**Project:** Nexus - Universal AI-Powered IDE  
**Purpose:** Verify all features are working correctly

---

## Pre-Flight Checks

Before testing, ensure:
- [ ] Development server is running (`pnpm dev`)
- [ ] Ollama is installed and running (if testing AI)
- [ ] Browser is Chrome/Edge/Firefox (latest version)
- [ ] No console errors on page load

---

## 1. Logo & Branding Tests

### Terminal Logo
1. Open Nexus
2. Open Terminal panel (View → Terminal)
3. **✅ Verify:** Nexus logo appears in welcome message
4. **✅ Verify:** Logo is visible in both light and dark modes

### About Dialog
1. Open Help → About
2. **✅ Verify:** Nexus logo appears in dialog
3. **✅ Verify:** "Nexus" branding (not "CodeX")

### Favicon
1. Check browser tab
2. **✅ Verify:** Nexus icon appears (not generic)

### Share Dialog
1. File → Share
2. **✅ Verify:** Nexus logo in share preview

**All logo tests passed?** ✅ / ❌

---

## 2. Language Support Tests

### Basic Language Detection

Test a sample of languages:

#### JavaScript
1. Create file: `test.js`
2. **✅ Verify:** Syntax highlighting active
3. **✅ Verify:** Status bar shows "JavaScript"
4. Type: `const x = 1;`
5. **✅ Verify:** Autocomplete works
6. **✅ Verify:** Can execute (Run button)

#### TypeScript
1. Create file: `test.ts`
2. **✅ Verify:** Syntax highlighting active
3. **✅ Verify:** Status bar shows "TypeScript"
4. Type: `const x: number = 1;`
5. **✅ Verify:** Type annotations are highlighted
6. **✅ Verify:** Can execute

#### Python
1. Create file: `test.py`
2. **✅ Verify:** Syntax highlighting active
3. **✅ Verify:** Status bar shows "Python"
4. Type: `def hello(): print("world")`
5. **✅ Verify:** Indentation is correct
6. **✅ Verify:** Can execute (if Python installed)

#### HTML
1. Create file: `index.html`
2. **✅ Verify:** Syntax highlighting active
3. **✅ Verify:** Status bar shows "HTML"
4. Type: `<div></div>`
5. **✅ Verify:** Tag autocomplete works
6. **✅ Verify:** Execute button disabled (non-executable)

#### CSS
1. Create file: `styles.css`
2. **✅ Verify:** Syntax highlighting active
3. **✅ Verify:** Status bar shows "CSS"
4. Type: `.class { color: red; }`
5. **✅ Verify:** Color highlighting works

#### Markdown
1. Create file: `README.md`
2. **✅ Verify:** Syntax highlighting active
3. **✅ Verify:** Status bar shows "Markdown"
4. Type: `# Heading`
5. **✅ Verify:** Heading is styled differently

#### Additional Languages (Spot Check)
- [ ] JSON (`.json`)
- [ ] YAML (`.yaml`)
- [ ] Go (`.go`)
- [ ] Rust (`.rs`)
- [ ] SQL (`.sql`)

**Language detection working for all tested?** ✅ / ❌

### Language Switching
1. Create file `example.js`
2. Write JavaScript code
3. Change language manually (status bar → select "Python")
4. **✅ Verify:** Syntax highlighting changes
5. **✅ Verify:** Status bar updates
6. **✅ Verify:** File still editable

**Language switching works?** ✅ / ❌

---

## 3. AI Integration Tests

### AI Availability Check
1. Open AI panel (View → AI Panel)
2. **✅ Verify:** Panel opens without errors
3. **✅ Verify:** Available models listed
4. **If Ollama running:** llama3, phi, or other models shown
5. **If Ollama not running:** "No models available" message shown

### AI - Explain Code (JavaScript)
1. Create file: `test.js`
2. Write:
   ```javascript
   function factorial(n) {
       return n === 0 ? 1 : n * factorial(n - 1);
   }
   ```
3. Select the code
4. Open AI panel
5. Click "Explain"
6. **✅ Verify:** AI generates explanation
7. **✅ Check:** Explanation mentions "JavaScript"
8. **✅ Check:** Explanation mentions "recursion"
9. **✅ Check:** Response is specific, not generic

### AI - Explain Code (Python)
1. Create file: `test.py`
2. Write:
   ```python
   def factorial(n):
       return 1 if n == 0 else n * factorial(n - 1)
   ```
3. Select the code
4. Open AI panel
5. Click "Explain"
6. **✅ Verify:** AI generates explanation
7. **✅ Check:** Explanation mentions "Python"
8. **✅ Check:** AI uses Python terminology (not JavaScript)
9. **✅ Check:** Different explanation than JavaScript version

### AI - Generate Code (JavaScript)
1. Create file: `api.js`
2. In AI panel, type: "Create a function to fetch user data from an API"
3. Click "Generate"
4. **✅ Verify:** Code is generated
5. **✅ Check:** Uses `async/await`
6. **✅ Check:** Uses `fetch` API
7. **✅ Check:** Has error handling
8. **✅ Check:** Is valid JavaScript

### AI - Generate Code (Python)
1. Create file: `api.py`
2. In AI panel, type: "Create a function to fetch user data from an API"
3. Click "Generate"
4. **✅ Verify:** Code is generated
5. **✅ Check:** Uses `requests` or `httpx`
6. **✅ Check:** Has type hints
7. **✅ Check:** Has docstring
8. **✅ Check:** Is valid Python
9. **✅ Check:** Different from JavaScript version

### AI - Refactor Code
1. Create messy code:
   ```javascript
   function x(a){if(a<2)return a;else return x(a-1)+x(a-2);}
   ```
2. Select code
3. Click "Refactor" in AI panel
4. **✅ Verify:** Code is improved
5. **✅ Check:** Better variable names
6. **✅ Check:** Proper formatting
7. **✅ Check:** Comments added
8. **✅ Check:** Functionality preserved

### AI - Fix Code
1. Create buggy code:
   ```javascript
   function divide(a, b) {
       return a / b;
   }
   ```
2. Select code
3. Type in AI: "Fix the division by zero issue"
4. Click "Fix"
5. **✅ Verify:** AI adds zero check
6. **✅ Verify:** Explains the fix

### AI - Document Code
1. Create undocumented function:
   ```python
   def calculate_average(numbers):
       return sum(numbers) / len(numbers)
   ```
2. Select code
3. Click "Document"
4. **✅ Verify:** Docstring added
5. **✅ Check:** Follows Python docstring format
6. **✅ Check:** Includes parameters and return value

### AI Model Switching
1. Open AI panel
2. **If multiple models available:**
   - Switch from llama3 to phi
   - Generate code with phi
   - **✅ Verify:** Response is faster
   - **✅ Verify:** Still functional
3. **If only one model:**
   - Mark as ✅

**All AI tests passed?** ✅ / ❌

---

## 4. Multi-Language Workspace Test

1. Create multiple files:
   - `server.js` (JavaScript)
   - `utils.py` (Python)
   - `styles.css` (CSS)
   - `README.md` (Markdown)

2. **For each file:**
   - **✅ Verify:** Correct syntax highlighting
   - **✅ Verify:** Correct status bar language
   - **✅ Verify:** AI understands the language context

3. Switch between files rapidly
4. **✅ Verify:** No lag or errors
5. **✅ Verify:** Language context updates correctly

**Multi-language workspace works?** ✅ / ❌

---

## 5. Execution Tests

### JavaScript Execution
1. Create `test.js`:
   ```javascript
   console.log("Hello from JavaScript");
   console.log(1 + 1);
   ```
2. Click Run
3. **✅ Verify:** Terminal shows output
4. **✅ Verify:** Output is correct

### TypeScript Execution
1. Create `test.ts`:
   ```typescript
   const greeting: string = "Hello TypeScript";
   console.log(greeting);
   ```
2. Click Run
3. **✅ Verify:** Compiles and runs
4. **✅ Verify:** Output correct

### Python Execution
1. Create `test.py`:
   ```python
   print("Hello from Python")
   print(2 + 2)
   ```
2. Click Run
3. **✅ Verify:** Python interpreter executes
4. **✅ Verify:** Output correct

### Non-Executable Language Handling
1. Create `index.html`
2. Add HTML content
3. Click Run button
4. **✅ Verify:** Button is disabled OR shows helpful message
5. **✅ Verify:** No crashes or errors

**All execution tests passed?** ✅ / ❌

---

## 6. Edge Cases & Error Handling

### Invalid Syntax
1. Create `test.js` with syntax error:
   ```javascript
   const x = {{{
   ```
2. Try to run
3. **✅ Verify:** Error is shown clearly
4. **✅ Verify:** App doesn't crash

### AI Offline
1. Stop Ollama: `ollama stop` or close Ollama app
2. Refresh Nexus
3. Open AI panel
4. **✅ Verify:** "AI offline" or "No models available" message
5. **✅ Verify:** Graceful degradation (no crash)
6. **✅ Verify:** Helpful message (e.g., "Start Ollama to enable AI")

### Large File
1. Create file with 1000+ lines
2. Open file
3. **✅ Verify:** Syntax highlighting still works
4. **✅ Verify:** Scrolling is smooth
5. **✅ Verify:** AI can still analyze Code (though may be slower)

### Rapid Language Switching
1. Create `test.txt`
2. Rapidly change language: JS → Python → Go → Rust → TS
3. **✅ Verify:** No crashes
4. **✅ Verify:** Highlighting updates correctly

**Edge case handling satisfactory?** ✅ / ❌

---

## 7. Performance Tests

### Editor Responsiveness
1. Create `test.js`
2. Type rapidly for 30 seconds
3. **✅ Verify:** No lag
4. **✅ Verify:** Syntax highlighting keeps up
5. **✅ Verify:** Cursor movements are smooth

### AI Response Time
1. Generate code with AI
2. Measure time from "Generate" click to response
3. **Expected:** 2-5 seconds for local Ollama
4. **✅ Verify:** Response within reasonable time
5. **✅ Verify:** Streaming works (text appears progressively)

**Performance acceptable?** ✅ / ❌

---

## 8. Accessibility & UX

### Language Selector Visibility
1. Look at status bar
2. **✅ Verify:** Language is clearly displayed
3. **✅ Verify:** Clicking it opens language selector
4. **✅ Verify:** Selector is searchable
5. **✅ Verify:** Languages are categorized

### AI Panel Visibility
1. Find AI panel toggle
2. **✅ Verify:** Easy to find (toolbar or menu)
3. **✅ Verify:** Clear icon/label
4. **✅ Verify:** Panel is intuitive

### Error Messages
1. Trigger various errors (invalid code, offline AI, etc.)
2. **✅ Verify:** Messages are clear and helpful
3. **✅ Verify:** No technical jargon for user-facing errors
4. **✅ Verify:** Suggest solutions when possible

**UX is professional and intuitive?** ✅ / ❌

---

## Final Verification

### Summary Checklist

- [ ] All logos rendering correctly
- [ ] 40+ languages have syntax highlighting
- [ ] Language detection works automatically
- [ ] AI provides language-specific assistance
- [ ] AI works with Ollama (llama3, phi, etc.)
- [ ] Executable languages can run
- [ ] Non-executable languages handled gracefully
- [ ] Multi-language workspaces work smoothly
- [ ] No crashes or critical bugs
- [ ] Performance is acceptable
- [ ] UX is professional and IDE-like
- [ ] Documentation is complete

**Overall Status:** ✅ PASS / ❌ FAIL / ⚠️ NEEDS IMPROVEMENT

---

## Reporting Issues

If any test fails, document:
1. **Test name**
2. **Expected behavior**
3. **Actual behavior**
4. **Steps to reproduce**
5. **Browser console errors** (if any)
6. **Screenshot** (if visual issue)

Report to: Kavix28

---

**Nexus** - Built by Kav IX28  
Universal AI-Powered Collaborative IDE
