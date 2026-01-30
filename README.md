# Nexus — Real-Time Collaborative IDE

[![Status](https://img.shields.io/badge/status-active%20development-blue)](https://github.com/Kavix28/nexus)
[![Architecture](https://img.shields.io/badge/architecture-complete-green)](./NEXUS_PROJECT_EVOLUTION.md)
[![Implementation](https://img.shields.io/badge/implementation-35%25-orange)](./DEVELOPMENT_STATUS.md)

**Nexus** is a production-ready, collaborative IDE platform designed for professional software teams. Built with a workspace-first architecture, safe AI integration, role-based access control, and horizontal scalability.

---

## 🎯 Project Vision

Transform real-time collaboration for software development by providing:
- **Multi-file workspace management** for realistic projects
- **Safe AI assistance** with mandatory review before code application
- **Enterprise-grade access control** with three-tier permissions
- **Durable persistence** with version history and recovery
- **Production scalability** to 2000+ concurrent rooms

**Target Users**: Small to medium software teams (2-50 developers), remote-first organizations, educational institutions, and open-source communities.

---

## 📊 Project Status

**Overall Completion**: ~35% implementation, 100% architecture  
**Phase Progress**:

| Phase | Focus | Status | Docs |
|-------|-------|--------|------|
| **Phase 3** | Multi-File IDE | 🟡 60% | [Plan](./PHASE_3_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_3_IMPLEMENTATION_SUMMARY.md) |
| **Phase 4** | Error Handling | 🟡 40% | [Plan](./PHASE_4_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_4_IMPLEMENTATION_SUMMARY.md) |
| **Phase 5A** | Permissions | 🟡 40% | [Plan](./PHASE_5A_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_5A_IMPLEMENTATION_SUMMARY.md) · [Spec](./NEXUS_TECHNICAL_SPEC_PHASE_5A.md) |
| **Phase 5B** | Persistence | 🟠 12% | [Plan](./PHASE_5B_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_5B_IMPLEMENTATION_SUMMARY.md) |
| **Phase 5C** | Organizations | 🟠 12% | [Plan](./PHASE_5C_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_5C_IMPLEMENTATION_SUMMARY.md) |
| **Phase 6** | Production Scaling | 🟡 30% | [Plan](./PHASE_6_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_6_IMPLEMENTATION_SUMMARY.md) |
| **Phase 6B** | Load Testing | ✅ 100% | [Plan](./PHASE_6B_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_6B_IMPLEMENTATION_SUMMARY.md) |
| **Phase 7** | Authentication | 🟠 12% | [Plan](./PHASE_7_IMPLEMENTATION_PLAN.md) · [Summary](./PHASE_7_IMPLEMENTATION_SUMMARY.md) |

**Legend**: ✅ Complete · 🟡 Partial · 🟠 Types Only

---

## 🚀 Quick Start

### For Users

**Try Nexus** (when deployed):
```
https://nexus.yourdomain.com
```

**Create a workspace**:
1. Visit the URL
2. Click "New Workspace"
3. Invite team members via share link
4. Start coding together in real-time

### For Developers

**Prerequisites**:
- Node.js 20+
- npm or yarn
- Redis (optional, for multi-instance setup)
- PostgreSQL (optional, for persistence)

**Clone and Install**:
```bash
git clone https://github.com/Kavix28/Nexus.git
cd nexus
npm install
```

**Environment Setup**:
Nexus runs safely without any API keys by default. To enable optional cloud AI (OpenAI/Anthropic), follow these steps:
1. Copy `apps/client/.env.example` to `apps/client/.env.local`
2. Add your own API keys to the `.env.local` file
3. Restart the development server

*Note: Local Ollama works without any API keys if installed on your machine.*

**Development Mode**:
```bash
# Terminal 1: Start server
cd apps/server
npm run dev

# Terminal 2: Start client
cd apps/client
npm run dev
```

**Access**: http://localhost:3000

📖 **See [CONTRIBUTOR_QUICK_START.md](./CONTRIBUTOR_QUICK_START.md) for detailed setup**

---

## 📚 Documentation Index

### 🎯 For Stakeholders & Decision-Makers

| Document | Purpose | Pages |
|----------|---------|-------|
| [**Executive Summary**](./NEXUS_EXECUTIVE_SUMMARY.md) | Business overview, ROI, timeline | 2 |
| [**Project Evolution**](./NEXUS_PROJECT_EVOLUTION.md) | Complete technical history | 25-30 |

### 🏗️ For Architects & Technical Leads

| Document | Purpose | Pages |
|----------|---------|-------|
| [**Phase 3 Plan**](./PHASE_3_IMPLEMENTATION_PLAN.md) | Multi-file workspace architecture | 15-20 |
| [**Phase 4 Plan**](./PHASE_4_IMPLEMENTATION_PLAN.md) | Error handling & resilience | 12-15 |
| [**Phase 5A Plan**](./PHASE_5A_IMPLEMENTATION_PLAN.md) | Teams & permissions | 18-20 |
| [**Phase 5A Spec**](./NEXUS_TECHNICAL_SPEC_PHASE_5A.md) | Detailed RBAC specification | 18-20 |
| [**Phase 5B Plan**](./PHASE_5B_IMPLEMENTATION_PLAN.md) | Persistence & history | 15-18 |
| [**Phase 5C Plan**](./PHASE_5C_IMPLEMENTATION_PLAN.md) | Organizations & templates | 16-18 |
| [**Phase 6 Plan**](./PHASE_6_IMPLEMENTATION_PLAN.md) | Production scaling | 20-25 |
| [**Phase 6B Plan**](./PHASE_6B_IMPLEMENTATION_PLAN.md) | Load testing & chaos engineering | 18-22 |
| [**Phase 7 Plan**](./PHASE_7_IMPLEMENTATION_PLAN.md) | Authentication & identity | 16-18 |

### 👨‍💻 For Developers & Contributors

| Document | Purpose |
|----------|---------|
| [**Contributor Quick Start**](./CONTRIBUTOR_QUICK_START.md) | Setup, architecture, first contribution |
| [**Workspace Quick Reference**](./WORKSPACE_QUICK_REFERENCE.md) | Phase 3 workspace operations |
| [**Phase 4 Integration Guide**](./PHASE_4_INTEGRATION_GUIDE.md) | Error handling integration |
| [**Development Status**](./DEVELOPMENT_STATUS.md) | Current implementation status |
| [**Codebase Explanation**](./CODEBASE_EXPLANATION.md) | Code structure overview |
| [**Project Guide**](./PROJECT_GUIDE.md) | Project features and usage |

### 🚀 For DevOps & Operations

| Document | Purpose | Pages |
|----------|---------|-------|
| [**Deployment Guide**](./NEXUS_DEPLOYMENT_GUIDE.md) | Production deployment on Kubernetes | 25-30 |

### 🧪 For QA & Testing

| Script | Purpose |
|--------|---------|
| [**load-test.ts**](./scripts/load-test.ts) | Automated load testing suite |
| [**chaos-test.sh**](./scripts/chaos-test.sh) | Chaos engineering scenarios |

---

## 🏗️ Architecture Overview

### Technology Stack

**Frontend**:
- Next.js 14 (React framework)
- TypeScript (type safety)
- Monaco Editor (code editing)
- Socket.IO Client (real-time sync)
- Tailwind CSS (styling)

**Backend**:
- Node.js 20 (runtime)
- Socket.IO (WebSocket server)
- TypeScript (type safety)
- PostgreSQL (persistence)
- Redis (caching & pub/sub)

**Infrastructure**:
- Kubernetes (orchestration)
- Docker (containerization)
- Prometheus + Grafana (monitoring)
- Let's Encrypt (SSL)

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCTION LAYER                         │
│  Kubernetes • Auto-Scaling • Redis Cluster • PostgreSQL     │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │          AUTHENTICATION LAYER                         │ │
│  │  User Identity • Magic Link • OAuth • JWT Tokens      │ │
│  │                                                       │ │
│  │  ┌─────────────────────────────────────────────────┐ │ │
│  │  │        ORGANIZATION LAYER                       │ │ │
│  │  │  Multi-Org • Templates • Org Roles              │ │ │
│  │  │                                                 │ │ │
│  │  │  ┌───────────────────────────────────────────┐ │ │ │
│  │  │  │    PERSISTENCE LAYER                      │ │ │ │
│  │  │  │  Database • Version History • Recovery    │ │ │ │
│  │  │  │                                           │ │ │ │
│  │  │  │  ┌─────────────────────────────────────┐ │ │ │ │
│  │  │  │  │  PERMISSION LAYER                   │ │ │ │ │
│  │  │  │  │  RBAC • Audit Trail • Enforcement   │ │ │ │ │
│  │  │  │  │                                     │ │ │ │ │
│  │  │  │  │  ┌───────────────────────────────┐ │ │ │ │ │
│  │  │  │  │  │  RESILIENCE LAYER             │ │ │ │ │ │
│  │  │  │  │  │  Error Boundaries • Graceful  │ │ │ │ │ │
│  │  │  │  │  │                               │ │ │ │ │ │
│  │  │  │  │  │  ┌─────────────────────────┐ │ │ │ │ │ │
│  │  │  │  │  │  │  APPLICATION LAYER      │ │ │ │ │ │ │
│  │  │  │  │  │  │  Multi-File Workspace   │ │ │ │ │ │ │
│  │  │  │  │  │  │  8 Languages • AI       │ │ │ │ │ │ │
│  │  │  │  │  │  └─────────────────────────┘ │ │ │ │ │ │
│  │  │  │  │  └───────────────────────────────┘ │ │ │ │ │
│  │  │  │  └─────────────────────────────────────┘ │ │ │ │
│  │  │  └───────────────────────────────────────────┘ │ │ │
│  │  └─────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

### 🗂️ Multi-File Workspace Management (Phase 3)
- Support for 100+ files per workspace
- 8 programming languages (HTML, JS, Python, Java, C++, C#, CSS, TypeScript)
- Intelligent entry point detection
- Real-time synchronization across users
- Professional file tree with drag-drop

### 🤖 Safe AI Integration (Phases 2A-2D)
- **Read Mode**: Context-aware code explanations
- **Write Mode**: Diff-based edits with mandatory review
- **Orchestration**: Multi-step refactoring workflows
- User always has final approval

### 🔐 Role-Based Access Control (Phase 5A)
- Three-tier hierarchy: Owner > Editor > Viewer
- 17 permission-gated actions
- Server-authoritative enforcement
- Complete audit trail
- Last-owner protection

### 💾 Durable State Management (Phase 5B)
- Database-backed persistence (PostgreSQL/SQLite)
- Version history with restore capability
- Debounced auto-save (3-second idle)
- Recovery from all failure scenarios

### 🏢 Organization Structure (Phase 5C)
- Multi-team organizations
- Project templates for faster starts
- Independent org and team roles
- Advisory standards (not enforced)

### 📈 Production Scalability (Phase 6)
- Horizontal scaling to 2000+ concurrent rooms
- Redis adapter for cross-instance sync
- Kubernetes-ready deployment
- Zero-downtime updates
- Comprehensive observability

### 🔑 Authentication & Identity (Phase 7)
- Passwordless magic link authentication
- OAuth (Google, GitHub)
- Anonymous-to-authenticated upgrade
- JWT-based sessions with auto-refresh

---

## 🧪 Testing

### Load Testing

```bash
# Run baseline performance test
npm run load-test:baseline

# Run stress test (2x load)
npm run load-test:stress

# Run reconnect storm (100 simultaneous)
npm run load-test:reconnect

# Run all tests
npm run load-test:all
```

### Chaos Engineering

```bash
# Interactive chaos test menu
./scripts/chaos-test.sh

# Options:
# 1. Kill server mid-session
# 2. Redis outage
# 3. Network latency injection
# 4. Database outage
# 5. Memory pressure
```

### Expected Performance

**Under normal load** (500 concurrent rooms):
- p95 latency: <200ms
- Throughput: 5000+ events/sec
- Event loss: 0%
- CPU: <70% (4-core)
- Memory: <60% (8GB)

---

## 🛠️ Development Workflow

### Project Structure

```
nexus/
├── apps/
│   ├── client/          # Next.js frontend
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   ├── lib/         # Utilities and stores
│   │   └── app/         # Next.js app router
│   └── server/          # Node.js backend
│       ├── src/
│       │   ├── service/ # Business logic
│       │   ├── config/  # Configuration
│       │   └── index.ts # Entry point
│       └── tsconfig.json
├── packages/
│   └── types/           # Shared TypeScript types
│       ├── workspace.ts
│       ├── team.ts
│       ├── permission.ts
│       └── ...
├── scripts/
│   ├── load-test.ts     # Load testing suite
│   └── chaos-test.sh    # Chaos engineering
├── k8s/                 # Kubernetes manifests
│   ├── server-deployment.yaml
│   ├── client-deployment.yaml
│   └── ingress.yaml
└── docs/                # All documentation (this folder)
```

### Making Changes

1. **Pick a Phase**: Choose from Phases 3-7 based on priority
2. **Read the Plan**: Review `PHASE_X_IMPLEMENTATION_PLAN.md`
3. **Check Status**: See `PHASE_X_IMPLEMENTATION_SUMMARY.md`
4. **Implement**: Follow the part-by-part roadmap
5. **Test**: Write tests, run load tests if applicable
6. **Document**: Update summary with progress

### Contribution Guidelines

See [CONTRIBUTOR_QUICK_START.md](./CONTRIBUTOR_QUICK_START.md) for:
- Detailed setup instructions
- Architecture walkthrough
- Coding standards
- Pull request process
- Testing requirements

---

## 📅 Roadmap

### Q1 2026 (Current)
- ✅ Complete architectural planning (8 phases)
- ✅ Implement Phase 3 core (workspace model)
- ✅ Implement Phase 5A server (permissions)
- 🟡 Phase 3 editor integration (in progress)
- 🟡 Phase 4 integration (in progress)

### Q2 2026
- Complete Phase 3 (multi-file IDE)
- Integrate Phase 4 (error handling)
- Implement Phase 5B (persistence)
- Private beta with select teams

### Q3 2026
- Implement Phase 6 (production scaling)
- Execute load tests
- Implement Phase 7 (authentication)
- Public beta launch

### Q4 2026 & Beyond
- Implement Phase 5C (organizations)
- Advanced collaboration features
- Template marketplace
- Enterprise features (SSO, compliance)

---

## 🤝 Contributing

We welcome contributions! Whether you're fixing bugs, adding features, or improving documentation.

**Before You Start**:
1. Read [CONTRIBUTOR_QUICK_START.md](./CONTRIBUTOR_QUICK_START.md)
2. Check [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) for current priorities
3. Open an issue to discuss major changes

**Development Process**:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

**Code Standards**:
- TypeScript strict mode
- No `any` types without justification
- Comprehensive JSDoc comments
- Pass all linters (ESLint, Prettier)
- Include tests for new features

---

## 📄 License

[MIT License](./LICENSE) - See LICENSE file for details

---

## 🙏 Acknowledgments

**Built With**:
- [Next.js](https://nextjs.org/) - React framework
- [Socket.IO](https://socket.io/) - Real-time engine
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - Code editor
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Redis](https://redis.io/) - Cache and pub/sub
- [Kubernetes](https://kubernetes.io/) - Orchestration

**Inspired By**:
- VS Code Live Share
- Replit
- CodeSandbox
- Google Docs collaboration model

---

## 📞 Support & Contact

**Documentation**: All `.md` files in this repository  
**Issues**: [GitHub Issues](https://github.com/Kavix28/nexus/issues)  
**Discussions**: [GitHub Discussions](https://github.com/Kavix28/nexus/discussions)  

**For Business Inquiries**: Contact via GitHub profile

---

## 🌟 Star History

If you find Nexus useful, please consider giving it a star ⭐

---

**Built with precision. Designed for scale. Made for teams.**

---

## Quick Links

| Category | Links |
|----------|-------|
| **Getting Started** | [Quick Start](#-quick-start) · [Contributor Guide](./CONTRIBUTOR_QUICK_START.md) |
| **Architecture** | [Project Evolution](./NEXUS_PROJECT_EVOLUTION.md) · [Executive Summary](./NEXUS_EXECUTIVE_SUMMARY.md) |
| **Implementation** | [Phase 3](./PHASE_3_IMPLEMENTATION_PLAN.md) · [Phase 5A](./PHASE_5A_IMPLEMENTATION_PLAN.md) · [Phase 6](./PHASE_6_IMPLEMENTATION_PLAN.md) |
| **Operations** | [Deployment Guide](./NEXUS_DEPLOYMENT_GUIDE.md) · [Load Testing](./scripts/load-test.ts) |
| **Status** | [Development Status](./DEVELOPMENT_STATUS.md) · [Roadmap](#-roadmap) |

---

**Last Updated**: January 24, 2026  
**Version**: 1.0  
**Status**: Active Development
