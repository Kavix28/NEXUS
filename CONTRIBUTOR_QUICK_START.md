# Nexus — Contributor Quick Start Guide

Welcome to Nexus! This guide will help you set up the development environment and make your first contribution.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Project Architecture](#project-architecture)
4. [Development Workflow](#development-workflow)
5. [Making Your First Contribution](#making-your-first-contribution)
6. [Coding Standards](#coding-standards)
7. [Testing Guidelines](#testing-guidelines)
8. [Common Tasks](#common-tasks)
9. [Troubleshooting](#troubleshooting)
10. [Getting Help](#getting-help)

---

## Prerequisites

### Required Software

**Node.js & npm**:
```bash
# Check versions
node --version  # Should be 20.x or higher
npm --version   # Should be 10.x or higher

# If not installed, download from:
# https://nodejs.org/ (LTS version)
```

**Git**:
```bash
# Check version
git --version  # Should be 2.x or higher

# If not installed:
# https://git-scm.com/downloads
```

**Code Editor**:
- **Recommended**: Visual Studio Code
- **Required Extensions**:
  - ESLint
  - Prettier
  - TypeScript
  - Tailwind CSS IntelliSense

### Optional (for Advanced Development)

**Docker** (for containerization testing):
```bash
docker --version
# https://docs.docker.com/get-docker/
```

**PostgreSQL** (for persistence development):
```bash
psql --version
# https://www.postgresql.org/download/
```

**Redis** (for multi-instance testing):
```bash
redis-cli --version
# https://redis.io/download
```

---

## Environment Setup

### 1. Fork and Clone

```bash
# Fork the repository on GitHub first, then:
git clone https://github.com/YOUR_USERNAME/nexus.git
cd nexus

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/nexus.git

# Verify remotes
git remote -v
```

### 2. Install Dependencies

```bash
# Install all dependencies (root, client, server, types)
npm install

# This uses npm workspaces to install for all packages
```

### 3. Environment Variables

Create `.env` files in both client and server:

**apps/server/.env**:
```bash
# Server port
PORT=3001

# Database (optional for basic development)
# DATABASE_URL=postgresql://user:password@localhost:5432/nexus

# Redis (optional for basic development)
# REDIS_URL=redis://localhost:6379

# Piston API (for code execution)
PISTON_API_URL=https://emkc.org/api/v2/piston

# JWT secrets (generate with: openssl rand -hex 32)
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here

# Environment
NODE_ENV=development
```

**apps/client/.env.local**:
```bash
# Socket.IO server URL
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# Environment
NEXT_PUBLIC_ENV=development
```

### 4. Start Development Servers

**Terminal 1 - Backend**:
```bash
cd apps/server
npm run dev
```

You should see:
```
✓ Server running on http://localhost:3001
✓ Socket.IO server ready
```

**Terminal 2 - Frontend**:
```bash
cd apps/client
npm run dev
```

You should see:
```
✓ Ready on http://localhost:3000
```

### 5. Verify Setup

1. Open http://localhost:3000
2. You should see the Nexus UI
3. Try creating a workspace
4. Open developer console (F12) - no errors should appear

---

## Project Architecture

### High-Level Overview

Nexus is built as a **monorepo** using **npm workspaces**:

```
nexus/
├── apps/
│   ├── client/         # Next.js frontend application
│   └── server/         # Node.js backend application
├── packages/
│   └── types/          # Shared TypeScript types
└── scripts/            # Testing and utility scripts
```

### Technology Stack

**Frontend** (`apps/client/`):
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Editor**: Monaco Editor
- **Real-time**: Socket.IO Client
- **State**: Zustand (stores)

**Backend** (`apps/server/`):
- **Runtime**: Node.js 20
- **Language**: TypeScript
- **WebSocket**: Socket.IO
- **Database**: PostgreSQL (optional)
- **Cache**: Redis (optional)

**Shared** (`packages/types/`):
- TypeScript type definitions
- Shared between client and server

### Frontend Structure

```
apps/client/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Home page
│   └── room/[roomId]/      # Room pages
├── components/             # React components
│   ├── workspace/          # Workspace-related components
│   │   └── file-tree.tsx
│   ├── editor/             # Editor components
│   ├── error-boundary.tsx  # Error handling
│   └── notification/       # Notification system
├── hooks/                  # Custom React hooks
│   └── use-permissions.ts
├── lib/                    # Utilities and helpers
│   ├── store/              # Zustand stores
│   │   └── workspace-store.ts
│   └── error-handler.ts
└── styles/
    └── globals.css         # Global styles
```

### Backend Structure

```
apps/server/src/
├── index.ts                # Entry point, Socket.IO setup
├── config/                 # Configuration
│   └── language-registry.ts
├── service/                # Business logic services
│   ├── workspace-service.ts
│   ├── execution-service.ts
│   ├── team-service.ts
│   ├── permission-service.ts
│   └── audit-service.ts
└── repository/             # Database repositories (planned)
    └── impl/
```

### Shared Types Structure

```
packages/types/
├── workspace.ts            # Workspace and file types
├── execution.ts            # Execution plan types
├── language.ts             # Language configuration
├── team.ts                 # Team and member types
├── permission.ts           # Permission and role types
├── audit.ts                # Audit logging types
├── user.ts                 # User and auth types
├── organization.ts         # Organization types
└── message.ts              # Socket.IO message types
```

---

## Development Workflow

### Understanding Phases

Nexus is built in **8 architectural phases**:

| Phase | Focus | Status | Priority |
|-------|-------|--------|----------|
| **3** | Multi-file workspaces | 60% | ⭐⭐⭐ High |
| **4** | Error handling | 40% | ⭐⭐ Medium |
| **5A** | Permissions | 40% | ⭐⭐ Medium |
| **5B** | Persistence | 12% | ⭐ Low |
| **5C** | Organizations | 12% | ⭐ Low |
| **6** | Production scaling | 30% | ⭐ Low |
| **6B** | Load testing | 100% | ✅ Ready |
| **7** | Authentication | 12% | ⭐ Low |

**For first-time contributors**, focus on:
1. **Phase 3** (core features)
2. **Phase 4** (error handling)
3. **Phase 5A** (permissions)

### Typical Development Flow

1. **Choose a Task**:
   - Check [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md)
   - Pick an incomplete feature from a phase
   - Open an issue to claim the task

2. **Read Documentation**:
   - Read `PHASE_X_IMPLEMENTATION_PLAN.md` for the phase
   - Review `PHASE_X_IMPLEMENTATION_SUMMARY.md` for current status
   - Check related code files

3. **Create Branch**:
   ```bash
   git checkout -b feature/phase-3-editor-integration
   ```

4. **Implement**:
   - Follow the implementation plan
   - Write TypeScript with strict types
   - Add JSDoc comments

5. **Test Locally**:
   - Start both servers
   - Test manually in browser
   - Run load tests if applicable

6. **Commit & Push**:
   ```bash
   git add .
   git commit -m "feat(phase-3): integrate Monaco editor with workspace store"
   git push origin feature/phase-3-editor-integration
   ```

7. **Open Pull Request**:
   - Reference the issue number
   - Include screenshots/videos if UI change
   - Describe what was implemented

---

## Making Your First Contribution

### Good First Issues

**Beginner-Friendly Tasks**:

1. **Add Language Support** (Phase 3):
   - Add a new language to `language-registry.ts`
   - Define entry point patterns
   - Test execution

2. **UI Improvements** (Phase 3):
   - Improve file tree styling
   - Add keyboard shortcuts
   - Enhance notifications

3. **Error Messages** (Phase 4):
   - Improve error message text
   - Add user-friendly explanations

4. **Documentation**:
   - Fix typos
   - Add code examples
   - Clarify confusing sections

### Example: Adding Ruby Language Support

**Step 1**: Update language registry

**File**: `apps/server/src/config/language-registry.ts`

```typescript
{
  name: 'Ruby',
  extensions: ['.rb'],
  executionTarget: ExecutionTarget.TERMINAL,
  entryPointPatterns: [
    { type: 'filename', value: 'main.rb' },
    { type: 'naming', value: /(main|app|run)\.rb$/i }
  ],
  executionCommand: (entryFile) => `ruby ${entryFile}`,
}
```

**Step 2**: Test it

Create a workspace with:
```ruby
# main.rb
puts "Hello from Ruby!"
```

Execute and verify output.

**Step 3**: Submit PR

```bash
git checkout -b feature/add-ruby-support
git add apps/server/src/config/language-registry.ts
git commit -m "feat(phase-3): add Ruby language support"
git push origin feature/add-ruby-support
```

---

## Coding Standards

### TypeScript Guidelines

**1. Use Strict Types** (no `any`):
```typescript
// ❌ Bad
function processFile(file: any) {
  return file.content;
}

// ✅ Good
function processFile(file: FileNode): string {
  return file.content;
}
```

**2. Add JSDoc Comments**:
```typescript
/**
 * Creates a new workspace with the given name
 * 
 * @param name - Human-readable workspace name
 * @param userId - ID of the user creating the workspace
 * @returns The created workspace
 */
function createWorkspace(name: string, userId: string): Workspace {
  // ...
}
```

**3. Use Enums for Constants**:
```typescript
// ✅ Good
enum Role {
  OWNER = 'owner',
  EDITOR = 'editor',
  VIEWER = 'viewer',
}
```

**4. Prefer Interfaces for Objects**:
```typescript
interface FileNode {
  fileId: string;
  name: string;
  content: string;
  language: string;
}
```

### React/Next.js Guidelines

**1. Functional Components with TypeScript**:
```typescript
interface FileTreeProps {
  workspace: Workspace;
  onFileSelect: (fileId: string) => void;
}

export function FileTree({ workspace, onFileSelect }: FileTreeProps) {
  // ...
}
```

**2. Use Hooks Appropriately**:
```typescript
// Custom hook example
function useWorkspace(workspaceId: string) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  
  useEffect(() => {
    loadWorkspace(workspaceId).then(setWorkspace);
  }, [workspaceId]);
  
  return workspace;
}
```

**3. Organize Imports**:
```typescript
// 1. External libraries
import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

// 2. Internal components
import { FileTree } from '@/components/workspace/file-tree';

// 3. Types
import type { Workspace } from '@/types/workspace';

// 4. Utilities
import { logger } from '@/lib/logger';
```

### Naming Conventions

- **Files**: `kebab-case.ts` (e.g., `workspace-service.ts`)
- **Components**: `PascalCase.tsx` (e.g., `FileTree.tsx`)
- **Functions**: `camelCase` (e.g., `createWorkspace`)
- **Types/Interfaces**: `PascalCase` (e.g., `Workspace`, `FileNode`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `MAX_FILE_SIZE`)

---

## Testing Guidelines

### Manual Testing Checklist

Before submitting a PR, test:

- [ ] Feature works in Chrome
- [ ] Feature works in Firefox
- [ ] No console errors
- [ ] No TypeScript errors (`npm run type-check`)
- [ ] Linter passes (`npm run lint`)
- [ ] Responsive on mobile (if UI change)

### Running Automated Tests

**Load Tests** (if applicable):
```bash
npm run load-test:baseline
```

**Chaos Tests** (if applicable):
```bash
./scripts/chaos-test.sh
```

### Writing Tests (Planned)

```typescript
// Unit test example (future)
describe('WorkspaceService', () => {
  it('should create a new workspace', () => {
    const service = new WorkspaceService();
    const workspace = service.create('test-workspace');
    
    expect(workspace.name).toBe('test-workspace');
    expect(workspace.files.size).toBe(0);
  });
});
```

---

## Common Tasks

### Adding a New Component

```bash
# Create component file
touch apps/client/components/workspace/my-component.tsx

# Edit file
```

```tsx
interface MyComponentProps {
  // Define props
}

export function MyComponent({ }: MyComponentProps) {
  return (
    <div>
      {/* Component JSX */}
    </div>
  );
}
```

### Adding a New Type

```bash
# Edit or create type file
vim packages/types/my-new-type.ts
```

```typescript
export interface MyNewType {
  id: string;
  name: string;
  createdAt: number;
}
```

### Adding a Server Service

```bash
# Create service file
touch apps/server/src/service/my-service.ts
```

```typescript
export class MyService {
  // Service methods
  doSomething() {
    // Logic
  }
}
```

### Adding a Socket Event

**Server** (`apps/server/src/index.ts`):
```typescript
socket.on('my-event', (data) => {
  // Handle event
  socket.emit('my-response', { success: true });
});
```

**Client** (component):
```typescript
useEffect(() => {
  socket.emit('my-event', { data: 'test' });
  
  socket.on('my-response', (response) => {
    console.log(response);
  });
  
  return () => {
    socket.off('my-response');
  };
}, []);
```

---

## Troubleshooting

### Common Issues

**1. Port Already in Use**

```bash
# Find process using port 3000 or 3001
lsof -i :3000  # On macOS/Linux
netstat -ano | findstr :3000  # On Windows

# Kill process
kill -9 <PID>
```

**2. Module Not Found**

```bash
# Clear node_modules and reinstall
rm -rf node_modules
rm package-lock.json
npm install
```

**3. Type Errors**

```bash
# Rebuild types
npm run build --workspace=packages/types
```

**4. Socket Connection Failed**

- Check server is running on port 3001
- Verify `NEXT_PUBLIC_SOCKET_URL` in `.env.local`
- Check browser console for errors

**5. Database Connection Error**

```bash
# If using PostgreSQL, check it's running
pg_isready

# Verify DATABASE_URL in .env
```

### Getting Debug Logs

**Server**:
```typescript
// Add debug logs
console.log('[DEBUG]', 'Variable value:', myVariable);
```

**Client**:
```typescript
// Use browser console
console.log('[DEBUG]', 'State:', workspace);
```

---

## Getting Help

### Resources

**Documentation**:
- [README.md](./README.md) - Project overview
- [NEXUS_PROJECT_EVOLUTION.md](./NEXUS_PROJECT_EVOLUTION.md) - Complete history
- [Phase Implementation Plans](./PHASE_3_IMPLEMENTATION_PLAN.md) - Detailed guides

**Community**:
- GitHub Issues (for bugs)
- GitHub Discussions (for questions)
- Pull Requests (for code review)

### Questions?

**Before Asking**:
1. Check documentation
2. Search existing issues
3. Read relevant implementation plan

**When Asking**:
- Provide context (what you're trying to do)
- Include error messages
- Share relevant code snippets
- Mention what you've tried

**Where to Ask**:
- **General questions**: GitHub Discussions
- **Bug reports**: GitHub Issues
- **Feature requests**: GitHub Issues
- **Code review**: Pull Request comments

---

## Next Steps

Now that you're set up:

1. **Explore the codebase**:
   - Browse `apps/client/components/`
   - Check `apps/server/src/service/`
   - Review `packages/types/`

2. **Pick a task**:
   - Check [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md)
   - Look for "Good First Issue" labels
   - Ask in Discussions if unsure

3. **Start coding**:
   - Follow the workflow above
   - Write clean, typed code
   - Test thoroughly

4. **Submit your PR**:
   - Clear description
   - Reference issue number
   - Be responsive to feedback

---

**Welcome to Nexus! Happy coding! 🚀**

---

**Last Updated**: January 24, 2026  
**Questions?** Open a GitHub Discussion
