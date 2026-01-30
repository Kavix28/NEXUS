# NEXUS TECHNICAL SPECIFICATION AND SYSTEM CHARACTERISTICS

**Project Name:** Nexus  
**Author & Sole Owner:** Kavix28  
**GitHub:** [https://github.com/Kavix28](https://github.com/Kavix28)  

_This project is independently designed and implemented. It is NOT forked, cloned, or derived from any repository._

---

## 1. Technology Stack Overview

Nexus relies on a modern, high-performance stack optimized for real-time collaboration and local-first AI inference.

| Layer | Technology | Purpose | Why This Choice |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 15 (App Router)** | UI Rendering, Routing, SSR | React Server Components (RSC) and Turbopack provide superior developer experience and runtime performance compared to CRA or Vite for this scale. |
| **UI Library** | **React 19** | Component Architecture | Latest React primitives (Actions, useOptimistic) enable cleaner state handling. |
| **Styling** | **Tailwind CSS 4** | Visual Styling | Utility-first approach ensures design consistency and zero runtime CSS overhead. |
| **Code Editor** | **Monaco Editor** | User Code Input | The core of VS Code. Provides the most robust, industry-standard editing experience with rich language support. |
| **Realtime Engine** | **Socket.IO w/ uWebSockets.js** | Event Signaling | `uWebSockets.js` backend allows serving 10x more concurrent connections than standard Node.js HTTP server. |
| **State Management** | **Zustand** | Client State | Minimalistic, hook-based store. significantly less boilerplate than Redux, easier to use than Context API for frequent updates. |
| **AI Runtime** | **Ollama** | Local LLM Inference | Enables privacy-focused, free, offline-capable AI coding assistance without external API dependencies. |
| **P2P Communication** | **Simple-Peer (WebRTC)** | Video/Voice Chat | Mesh networking architecture avoids expensive media server relay (SFU/MCU) costs. |
| **Build Tooling** | **Turborepo** | Monorepo Management | Efficiently manages the workspace (client/server packages) with remote caching capabilities. |
| **Runtime Client** | **Node.js** | Server Runtime | JavaScript ubiquity allows code sharing (types/utilities) between client and server. |

---

## 2. Detailed Component Breakdown

### A. Monaco Editor Wrapper
*   **Responsibility:** Renders the code editing interface, handles syntax highlighting, intellisense, and captures user keystrokes for synchronization.
*   **Input:** User keystrokes, external `EditOp` events from socket.
*   **Output:** `EditOp` object (text, safe-range coordinates) sent to server.
*   **Failure Behavior:** Falls back to a localized read-only state if the socket disconnects; buffers local changes until reconnected.
*   **Performance:** Heavy instantiation cost (~50ms); optimized by keeping a singleton instance where possible.

### B. Realtime Collaboration Engine (Socket.IO + uWebSockets.js)
*   **Responsibility:** Syncs code changes, cursors, presence, and chat messages between clients.
*   **Input:** JSON payloads via WebSocket.
*   **Output:** Broadcasted JSON events to room participants.
*   **Failure Behavior:** Automatic reconnection logic with exponential backoff. Queues critical events (like code edits) to prevent data loss during transient network partitions.
*   **Performance:** highly optimized JSON serialization. Latency target < 50ms.

### C. AI System (Local-First Strategy)
*   **Responsibility:** Provides code completion, refactoring, and explanation.
*   **Input:** Context window (current file content + cursor position) + User Prompt.
*   **Output:** Streaming text response.
*   **Models:**
    *   **Llama 3 (8B):** General purpose, high accuracy.
    *   **Phi-3 (Mini):** High speed, lower resource usage, suitable for older hardware.
*   **Failure Behavior:** Graceful degradation. If local Ollama is unreachable, UI shows a "warming up/unavailable" state without crashing.
*   **Performance:** Bound by local GPU/CPU. Llama 3 on M1/M2 silicon averages ~20-30 tokens/sec.

### D. Code Execution Pipeline (Piston API)
*   **Responsibility:** Executes user code in a sandboxed environment.
*   **Input:** Source code + Language ID + Stdin.
*   **Output:** Stdout, Stderr, Exit Code.
*   **Failure Behavior:** Returns standard HTTP 4xx/5xx errors to the frontend. Non-blocking; does not crash the editor.
*   **Performance:** External API dependency. Latency typically 200ms - 2000ms depending on queue depth and code complexity.

### E. Room & Session Manager
*   **Responsibility:** Manages lifecycle of rooms (creation, join, leave, destruction).
*   **Input:** Room IDs, User Names.
*   **Output:** Session Tokens, Room State.
*   **Failure Behavior:** Validates existence before join. Prevents access to expired rooms.
*   **Performance:** In-memory map lookups (O(1)). Very fast.

---

## 3. Resource Usage & System Requirements

### 📊 Local Development Requirements (For Developers)

| Resource | Minimum | Recommended | Notes |
| :--- | :--- | :--- | :--- |
| **RAM** | 8 GB | 16 GB | Node.js + Webpack/Turbo + Browser take ~4GB. AI requires remaining. |
| **CPU** | 4 Cores | 8 Cores (Apple Silicon/Ryzen) | AI inference is CPU/GPU heavy. |
| **Disk** | 20 GB | 50 GB | Large dependencies + LLM Model Weights (Llama 3 is ~4.7GB). |

### 📊 Runtime Resource Usage (Per Client User)

| Component | Approx RAM | CPU Impact | Notes |
| :--- | :--- | :--- | :--- |
| **Monaco Editor** | ~150 MB | Low | Increases with file size/tokenization depth. |
| **Realtime Sync** | ~10-20 MB | Low | Mostly idle listeners waiting for I/O. |
| **AI (Phi-3)** | ~2.5 GB | Medium | Runs locally; impacts system if hardware acceleration missing. |
| **AI (Llama 3)** | ~5 GB | High | Significant memory pressure on low-end machines. |
| **Video Call** | ~100 MB | Medium | Encoding/Decoding costs per peer connection. |

*Estimates based on standard Chrome/Edge runtime profiling.*

---

## 4. Accuracy, Reliability & Correctness

### Synchronization Accuracy
*   **Guarantee:** Eventual Consistency.
*   **Method:** Last-Write-Wins (LWW) granularity at the line/operation level is generally applied, though strict Operational Transformation (OT) or CRDTs are better for character-level precision. Nexus prioritizes low-latency broadcasting.
*   **Ordering:** Relying on TCP/WebSocket ordered delivery. Race conditions handled by server-side serialization of broadcast events.

### Execution Accuracy
*   **Deterministic:** Yes. Code executed via Piston runs in isolated Docker containers.
*   **Isolation:** High. Sandbox prevents system access. Same code = Same output (ignoring time/random functions).

### AI Accuracy
*   **Non-Deterministic:** By nature, LLMs are probabilistic.
*   **Limitations:** AI may hallucinate APIs or syntax.
*   **User Expectation:** AI is an "Assistant", not a "Compiler". User verification of AI output is mandatory. Use of "Temperature" parameter controls creativity vs determinism.

---

## 5. Scalability & Room Capacity

### 📊 Room Capacity Estimates

| Scenario | Max Users | Limiting Factor | Notes |
| :--- | :--- | :--- | :--- |
| **Code Collaboration** | ~30-50 | Frontend Rendering | Too many cursors/decorations slow down Monaco rendering. |
| **Video/Voice (Mesh)** | 4-6 | Client Bandwidth | Mesh network requires N*(N-1) connections. Bandwidth usage grows quadratically. |
| **Audio Only** | ~10-15 | Client CPU/Bandwidth | Audio packets are smaller, allowing slightly larger mesh. |

*   **Server Scalability:** `uWebSockets.js` can handle 10k+ concurrent connections easily on a single thread. The bottleneck is client-side code rendering and P2P mesh saturation, not the signaling server.

---

## 6. Video / Voice Communication

*   **Technology:** WebRTC via `simple-peer`.
*   **Architecture:** **Peer-to-Peer (Mesh Topology)**.
*   **Why Mesh?**
    *   **Cost:** Zero server bandwidth costs for media streaming.
    *   **Privacy:** Media flows directly between users, encrypted by DTLS/SRTP.
    *   **Latency:** Lowest possible latency (direct path).
*   **Constraints:** High upload bandwidth requirement for users as room size increases. Not suitable for webinar-style rooms (require SFU).

---

## 7. Performance Characteristics

*   **Editor Sync Latency:**
    *   *Ideal:* < 30ms (Local network)
    *   *Average:* 80-120ms (Regional internet)
    *   *Poor:* > 300ms (High jitter/Packet loss causes "jumping" cursors)

*   **AI Response Latency (Local):**
    *   *Time to First Token (TTFT):* ~200ms - 1s (Depends on model loaded state).
    *   *Generation Speed:* User perception of "live typing".

*   **Code Execution Latency:**
    *   *Cold Start:* ~1-2s (Container spin-up)
    *   *Warm:* ~300ms + Execution Time

---

## 8. Constraints & Known Limitations

1.  **Strict Local-First AI Dependency:** Users *must* have Ollama running locally for the "Local" AI provider to work. There is no fallback to a centralized server-side LLM proxy (by design, for privacy/cost).
2.  **No Offline Mode:** The collaborative nature requires an active WebSocket connection. Editing while offline will not sync and may result in version conflicts upon reconnection.
3.  **Conflict Resolution:** While robust for typical pair programming, simultaneous editing of the *exact same line* by 3+ users may result in race conditions (last write wins).
4.  **Mobile Support:** The UI is responsive, but Monaco Editor is known to have poor UX on touch devices (virtual keyboards, lack of F-keys/shortcuts).

---

## 9. System Assumptions

*   **Browser:** Modern Chromium-based (Chrome, Edge, Brave) or Firefox. WebRTC support is required.
*   **Network:** Stable WebSocket connection support (proxies/firewalls must allow `ws://` upgrade).
*   **Ollama:** Assuming API is accessible at `http://localhost:11434` (standard port).
*   **Environment:** Development assumes `localhost`; Production assumes Vercel/Node environment with proper Environment Variables configured.

---

## 10. Summary for Evaluators

Nexus represents a **modern, privacy-conscious approach to collaborative development**. By leveraging **Next.js** for a robust frontend, **Socket.IO/uWebSockets** for high-performance signaling, and **Local AI (Ollama)**, it provides a premium developer experience without the recurring costs of cloud-based AI rendering.

The architectural decision to use **P2P WebRTC** for media and **Client-Side AI** shifts the computational burden to the edge, making the central infrastructure lightweight and highly scalable. This is an engineering trade-off that favors privacy and cost-efficiency over low-end client hardware support.

The system is designed to be **resilient** (graceful AI degradation), **performant** (minimal server load), and **maintainable** (monorepo, typed codebase).
