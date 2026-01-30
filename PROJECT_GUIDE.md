# Nexus - Complete Project Guide

## 🎯 What is Nexus?

**Nexus** is a **real-time collaborative code editor** that allows multiple people to code together simultaneously in their web browser—**no sign-up required**. Think of it as "Google Docs for coding" with powerful features like video chat, live HTML preview, and code execution.

---

## 🌟 Core Features

### 1. **Real-Time Collaboration**
- **Multiple users** can edit the same code file simultaneously
- See **everyone's cursors and selections** in different colors
- **Follow mode**: Watch what another user is doing in real-time
- All changes sync **instantly** across all participants

### 2. **Code Editor**
- **Monaco Editor** (the same editor used in VS Code)
- **Syntax highlighting** for 90+ programming languages
- **IntelliSense** code completion
- **Error detection** and linting
- **Customizable themes** and settings (export/import as JSON)

### 3. **Code Execution**
- Run code in **80+ languages** (Python, JavaScript, C++, Java, etc.)
- Uses **Piston API** for safe, sandboxed execution
- **Shared terminal** - everyone sees the output
- Pass **arguments and stdin input** to your programs
- **Download terminal output** as text file

### 4. **Live HTML Preview**
- Instant preview of HTML/CSS/JavaScript
- **Pre-loaded libraries**: Tailwind CSS, Alpine.js, GSAP, Chart.js, Lucide Icons, and more
- Updates **in real-time** as you type
- Perfect for web development and UI prototyping

### 5. **Collaborative Notepad**
- Rich text editor with **markdown support**
- Formatting: bold, italic, headers, lists, tables
- Insert images, links, code blocks
- Save/open notes as `.md` files
- **Real-time sync** across all users

### 6. **Video & Voice Communication**
- **WebRTC** peer-to-peer video/voice chat
- Toggle camera, microphone, speakers
- Select specific devices (multiple cameras/mics)
- No server relay - direct P2P connection

### 7. **GitHub Integration**
- **Connect your GitHub account** (OAuth)
- **Open files** directly from your repositories
- **Save files** back to GitHub with commit messages
- Browse repositories, branches, and file trees

### 8. **Room System**
- **Create a room**: Get a unique room ID (e.g., `ABCD-1234`)
- **Join a room**: Via room ID, invite link, or QR code
- **No sign-up**: Just enter your name and start coding
- **Room auto-cleanup**: Rooms are deleted when last user leaves

---

## 🏗️ How It Works

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      WEB BROWSER                            │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Code Editor │  │ Live Preview │  │ Video Chat       │  │
│  │ (Monaco)    │  │ (Sandpack)   │  │ (WebRTC)         │  │
│  └─────────────┘  └──────────────┘  └──────────────────┘  │
│         │                 │                    │            │
│         └─────────────────┴────────────────────┘            │
│                           │                                 │
│                  WebSocket Connection                       │
└───────────────────────────┼─────────────────────────────────┘
                            │
                   ┌────────┴────────┐
                   │  Socket.IO      │
                   │  Server         │
                   │  (Node.js)      │
                   └────────┬────────┘
                            │
                    ┌───────┴────────┐
                    │                │
            ┌───────▼──────┐  ┌─────▼──────┐
            │ Piston API   │  │ GitHub API │
            │ (Execute     │  │ (Repos)    │
            │  Code)       │  │            │
            └──────────────┘  └────────────┘
```

### Communication Flow

1. **User creates/joins a room**
   - Frontend sends `CREATE` or `JOIN` event to server
   - Server generates unique room ID or validates existing room
   - Server adds user socket to room and broadcasts user list

2. **User types code**
   - Editor detects change and sends `UPDATE_CODE` event
   - Server broadcasts change to all other users in room
   - Other users' editors apply the change instantly

3. **User moves cursor**
   - Editor sends `UPDATE_CURSOR` event
   - Server broadcasts cursor position
   - Other users see the cursor move in real-time

4. **User runs code**
   - Frontend calls Piston API with code + language
   - Result is sent to server via `UPDATE_TERM` event
   - Server broadcasts result to all users
   - Everyone sees the output in shared terminal

5. **User starts video**
   - User clicks camera button
   - Frontend creates WebRTC peer connections
   - Signaling data exchanged via server (`SIGNAL` events)
   - Direct P2P video/audio stream established

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **pnpm** package manager (install: `npm install -g pnpm`)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Kavix28/Nexus.git
cd Nexus

# 2. Install dependencies
pnpm install

# 3. Setup environment variables (optional for local dev)
cp apps/client/.env.example apps/client/.env
# Edit .env if you want GitHub OAuth, Sentry, etc.

# 4. Start development servers
pnpm dev
```

This will start:
- **Frontend** on `http://localhost:3000`
- **Backend** on `http://localhost:3001`

### Usage

1. Open `http://localhost:3000` in your browser
2. Create a new room or join an existing one
3. Start coding with others in real-time!

---

## 📂 Project Structure

Nexus uses a **monorepo** structure managed by **Turborepo**:

```
Nexus/
├── apps/
│   ├── client/           ← Frontend (Next.js)
│   │   ├── app/          ← Pages & API routes
│   │   ├── components/   ← React components
│   │   ├── lib/          ← Utilities & services
│   │   └── public/       ← Static assets
│   │
│   └── server/           ← Backend (Socket.IO)
│       ├── src/
│       │   ├── service/  ← Socket services
│       │   └── index.ts  ← Server entry point
│       └── tests/        ← Backend tests
│
├── packages/
│   └── types/            ← Shared TypeScript types
│
├── docs/                 ← Documentation & images
├── scripts/              ← Build scripts
└── .github/workflows/    ← CI/CD pipelines
```

---

## 🛠️ Technology Stack

### Frontend
- **Next.js** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Monaco Editor** - VS Code's editor
- **Sandpack** - Live HTML preview
- **MDXEditor** - Rich text notepad
- **simple-peer** - WebRTC for video/voice
- **Socket.IO Client** - Real-time communication

### Backend
- **Node.js** - JavaScript runtime
- **Socket.IO** - WebSocket server
- **µWebSockets.js** - High-performance HTTP/WebSocket
- **TypeScript** - Type safety

### Build & DevOps
- **Turborepo** - Monorepo build system
- **pnpm** - Fast package manager
- **Playwright** - E2E testing
- **Jest** - Unit testing
- **ESLint + Prettier** - Code quality
- **Husky** - Git hooks
- **GitHub Actions** - CI/CD
- **Vercel** - Frontend hosting
- **Render** - Backend hosting

---

## 🎮 Using Nexus

### Creating a Room

1. Go to homepage
2. Enter your name
3. Click "Create Room"
4. Share the room ID or invite link with others

### Joining a Room

**Option 1: Room ID**
1. Get room ID from creator (e.g., `ABCD-1234`)
2. Enter room ID on homepage (hyphen auto-added)
3. Enter your name and click "Join"

**Option 2: Invite Link**
1. Click the shared invite link
2. Enter your name and click "Join"

**Option 3: QR Code**
1. Scan QR code with phone
2. Enter your name and join

### Collaborative Editing

**Multi-Cursor**:
- Each user has a **unique color** for their cursor
- Cursor labels show **usernames**
- See **real-time text selections** highlighted

**Follow Mode**:
1. Click "Follow User" button (top right)
2. Select a user from dropdown
3. Your view will sync with their scrolling and cursor

**Keyboard Shortcuts**:
- Standard editor shortcuts (Ctrl+C, Ctrl+V, etc.)
- See `View > Menu Bar` for all shortcuts

### Running Code

1. Write code in the editor
2. Click "Run Code" button (top bar)
3. **Optional**: Click arrow next to button to add arguments/stdin
4. View output in shared terminal (bottom panel)

**Supported Languages**:
- Python, JavaScript, Java, C, C++, Go, Rust, Ruby, PHP, and 70+ more
- See [Piston docs](https://github.com/engineer-man/piston) for full list

### Live HTML Preview

1. Set language to **HTML** (bottom status bar)
2. Write HTML/CSS/JS code
3. Toggle "Live Preview" panel: `View > Live Preview`
4. Preview updates automatically

**Pre-loaded Libraries**:
- Tailwind CSS (utility classes)
- Alpine.js (reactive data binding)
- GSAP (animation)
- Chart.js (charting)
- Lucide Icons
- Tippy.js (tooltips)

### GitHub Integration

**Connect to GitHub**:
1. Click "Settings" button (top right)
2. Click "Connect to GitHub"
3. Authorize app (requires `repo` permission)

**Open File from GitHub**:
1. `File > Open from GitHub`
2. Select repository, branch, and file
3. File loads into editor (language auto-detected)

**Save File to GitHub**:
1. `File > Save to GitHub`
2. Select repository and branch
3. Enter file path and commit message
4. Click "Save" (creates commit)

### Video & Voice Chat

**Enable Camera/Mic**:
1. Grant browser permission for media devices
2. Click camera/mic buttons in right panel
3. Select device from dropdown if needed

**Change Devices**:
- Click dropdown next to camera/mic button
- Select from available devices

**Audio Output**:
- Click speaker button dropdown
- Select output device (headphones, speakers, etc.)

### Using the Notepad

**Rich Text Editing**:
- Use toolbar for formatting (bold, italic, etc.)
- Insert tables, images, links
- Create headers, lists, blockquotes

**Markdown Mode**:
- Click "Source" button to toggle markdown view
- Write raw markdown syntax
- Switch back to "Rich Text" to render

**Save/Open Notes**:
- Click save icon to download as `.md` file
- Click open icon to upload existing note

---

## 📊 Room Management

### Room Lifecycle

1. **Room Created**
   - Server generates unique 8-character ID (e.g., `XJKL-9AMP`)
   - Room added to in-memory cache
   - Creator joins room

2. **Users Join**
   - Each user gets a unique `customId` (UUID)
   - User list updated for all participants
   - New user receives current code, language, and notepad content

3. **Room Active**
   - All changes synced in real-time
   - Room data stored in server memory (Maps)

4. **Room Deleted**
   - When last user leaves, room is cleaned up
   - All room data removed from cache
   - No persistence - rooms are ephemeral

### Data Persistence

**Client-Side** (localStorage):
- Editor settings (theme, font size, etc.)
- GitHub access token
- User preferences

**Server-Side** (in-memory Maps):
- Room code content
- Room language
- Room notepad content
- User list per room

**No Database**:
- All data is ephemeral
- Rooms deleted when empty
- No long-term storage

---

## 🧪 Testing

### Frontend Tests (Playwright)

```bash
# Run all E2E tests
pnpm test:client

# Run with UI (interactive mode)
pnpm test:client:ui

# Debug mode
pnpm test:client:debug

# View test report
pnpm test:client:report
```

**Test Coverage**:
- Room creation/joining
- Real-time code editing
- Cursor synchronization
- GitHub integration
- Terminal output

### Backend Tests (Jest)

```bash
# Run unit tests
pnpm test:server

# Watch mode (auto-rerun on changes)
pnpm test:server:watch

# Test remote server
pnpm test:server:remote
```

**Test Coverage**:
- Room service (create, join, leave)
- Code service (sync, update)
- User service (connect, disconnect)
- WebRTC service (signaling)

---

## 🚀 Deployment

### Frontend (Vercel)

Nexus frontend is deployed on **Vercel**:
- Auto-deploys from `main` branch
- Global CDN for fast loading
- Edge functions for API routes
- Preview deployments for PRs

**Production URL**: http://localhost:3000

### Backend (Render)

Backend is deployed on **Render**:
- Auto-deploys from `main` branch
- Always-on web service (not serverless)
- WebSocket support
- Auto-scaling

**Production URL**: `wss://nexus-server.onrender.com`

### CI/CD Pipeline

1. **Push to `main`** branch
2. **GitHub Actions** run:
   - Playwright E2E tests
   - Jest unit tests
   - CodeQL security scan
3. If tests pass:
   - Vercel Deploy Hook triggered (frontend)
   - Render Deploy Hook triggered (backend)
4. **Production deployment** complete

---

## 🛡️ Security & Privacy

### Data Handling

- **No sign-up required** - just enter a name
- **No data persistence** - rooms deleted when empty
- **No logs** - code is not stored or monitored
- **HTTPS/WSS** - all communication encrypted

### GitHub OAuth

- **Permissions**: `repo` scope (read/write access)
- **Token storage**: Client-side only (localStorage)
- **No backend storage** - tokens never sent to server
- Can disconnect anytime from Settings

### Code Execution

- **Sandboxed** via Piston API (trusted third-party)
- No server-side execution
- Rate limiting by Piston
- Execution results shared in room only

### WebRTC

- **Peer-to-peer** - no server relay
- **No recording** - streams not stored
- **Browser permissions** - user must allow camera/mic
- Disconnect anytime

---

## 🔧 Configuration

### Client Environment Variables

**File**: `apps/client/.env`

```bash
# GitHub OAuth (required for GitHub integration)
GITHUB_CLIENT_SECRET_PROD=<your_secret>
GITHUB_CLIENT_SECRET_DEV=<your_dev_secret>

# Sentry (optional - error tracking)
SENTRY_AUTH_TOKEN=<your_token>

# Better Stack (optional - uptime monitoring)
BETTERSTACK_API_KEY=<your_key>

# Turborepo (optional - remote caching)
TURBO_TEAM=<your_team>
TURBO_TOKEN=<your_token>
```

### Server Configuration

**File**: `apps/server/src/cors-config.ts`

```typescript
// Allowed origins for CORS
export const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3000',
] as const;
```

### Editor Settings

**Export Settings**:
1. Settings > Export Settings
2. Downloads `nexus-editor-settings.json`

**Import Settings**:
1. Settings > Import Settings
2. Upload JSON file

**Settings Include**:
- Theme (light/dark)
- Font family and size
- Tab size
- Line numbers
- Minimap
- Word wrap
- And 20+ more options

---

## 🎨 Customization

### Editor Themes

Nexus includes custom Monaco themes:
- **Nexus Light** (default light theme)
- **Nexus Dark** (default dark theme)

Themes defined in `lib/init-editor-theme.ts`.

### UI Themes

Uses Tailwind CSS with custom color palette:
- Follows system dark/light mode
- Customizable in `tailwind.config.ts`

### Panel Layout

**Resizable Panels**:
- Drag dividers to resize
- Toggle panels: `View > Panel Name`
- Default sizes:
  - Notepad: 20%
  - Editor: 60%
  - Live Preview: 40%
  - Terminal: 25%
  - Webcam: 15%

---

## 📈 Performance Optimizations

### Client-Side

1. **Memoization**: Heavy components memoized with `React.memo`
2. **Code splitting**: Next.js automatic code splitting
3. **Lazy loading**: Components loaded on demand
4. **Debouncing**: Cursor updates throttled to 100ms

### Server-Side

1. **In-memory caching**: `Map` data structures for O(1) lookups
2. **Event optimization**: Only broadcast to room members
3. **µWebSockets.js**: High-performance WebSocket server
4. **No database**: Zero DB query overhead

### Build Optimizations

1. **Turborepo caching**: Incremental builds, parallel tasks
2. **pnpm**: Fast, disk-efficient package manager
3. **Tree shaking**: Dead code elimination
4. **Minification**: Production builds minified

---

## 🐛 Troubleshooting

### Common Issues

**Live Preview Not Updating**:
- Re-toggle: `View > Live Preview`
- Check if language is HTML
- Refresh page if issue persists

**Code Not Syncing**:
- Check internet connection
- Leave room and create new one
- Clear browser cache

**Video/Audio Not Working**:
- Grant browser permissions (camera/mic)
- Check device selection in dropdown
- Ensure no other app is using camera/mic
- Try different browser (Chrome recommended)

**GitHub Integration Failing**:
- Reconnect GitHub account
- Check if token expired
- Verify repo permissions

**Room Not Found**:
- Check room ID format (XXXX-XXXX)
- Room may have been deleted (last user left)
- Create new room

### Debug Mode

**Client-Side Debug**:
```javascript
// Open browser console
localStorage.setItem('debug', 'socket.io-client:*');
// Reload page to see Socket.IO logs
```

**Server-Side Debug**:
```bash
# Set DEBUG environment variable
DEBUG=socket.io:* pnpm --filter server dev
```

---

## 🤝 Contributing

We welcome contributions! Here's how:

### 1. Fork & Clone
```bash
git clone https://github.com/YOUR_USERNAME/Nexus.git
cd Nexus
pnpm install
```

### 2. Create Feature Branch
```bash
git checkout -b feat/your-feature-name
```

### 3. Make Changes
- Write code
- Add tests if applicable
- Follow code style (ESLint + Prettier)

### 4. Commit
```bash
# Use Conventional Commits format
git commit -m "feat: add dark mode toggle"
git commit -m "fix: resolve cursor sync bug"
```

**Commit Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Adding tests
- `chore`: Maintenance tasks

### 5. Push & PR
```bash
git push origin feat/your-feature-name
```
Then create Pull Request on GitHub.

### Code Review

PRs require:
- ✅ All tests passing (Playwright + Jest)
- ✅ Code style checks (ESLint + Prettier)
- ✅ Security scan (CodeQL)
- ✅ Approval from maintainer

---

## 📚 Documentation

- **User Manual**: `manual.md` - Complete feature guide
- **README**: `README.md` - Quick start & overview
- **Codebase Explanation**: `CODEBASE_EXPLANATION.md` - Deep technical dive
- **API Docs**: Inline JSDoc comments in code

---

## 📞 Support

### Get Help

- **Issues**: [GitHub Issues](https://github.com/Kavix28/Nexus/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Kavix28/Nexus/discussions)

### Report a Bug

1. Check existing issues
2. Create new issue with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Browser/OS version
   - Screenshots/logs if applicable

### Feature Requests

1. Check existing discussions
2. Create feature request with:
   - Use case
   - Proposed solution
   - Alternative solutions considered

---

## 📜 License

**Apache License 2.0**

- ✅ Commercial use
- ✅ Modification
- ✅ Distribution
- ✅ Patent use
- ✅ Private use

See `LICENSE` file for full text.

---

## 👨‍💻 Author

**Project Owner**
- Website: https://Kavix28.dev
- GitHub: https://github.com/Kavix28
- Project: Part of Kavix28 Level 4 Original Work

---

## 🎉 Acknowledgments

- **Monaco Editor** by Microsoft
- **Sandpack** by CodeSandbox
- **Piston** by Engineer Man for code execution
- **shadcn/ui** by shadcn for UI components
- All open-source contributors

---

## 📊 Project Stats

- **Lines of Code**: ~15,000+
- **Languages**: TypeScript (95%), CSS (3%), JSON (2%)
- **Dependencies**: ~150 packages
- **Testing Coverage**: 80%+ critical paths
- **Deployment Time**: ~2 minutes (auto-deploy)
- **Active Users**: View at [status page](https://status.Kavix28.dev)

---

## 🔮 Roadmap

**Planned Features**:
- [ ] Search & replace in editor
- [ ] File upload/download
- [ ] More pre-loaded live preview libraries
- [ ] Room persistence (optional user accounts)
- [ ] Code difference visualization
- [ ] Custom room URLs (e.g., `/room/my-team`)
- [ ] Screen sharing
- [ ] Chat messages
- [ ] Code comments & annotations
- [ ] Import from GitHub gists

**Improvements**:
- [ ] Mobile responsive design
- [ ] Offline mode (service worker)
- [ ] Better error messages
- [ ] Performance profiling
- [ ] Accessibility (WCAG 2.1 AA)

---

## 🌐 Links

- **Live Demo**: http://localhost:3000
- **GitHub Repo**: https://github.com/Kavix28/Nexus
- **Status Page**: https://status.Kavix28.dev
- **Author Portfolio**: https://Kavix28.dev

---

**Happy Coding! 🎉**

_Last Updated: January 2026_
