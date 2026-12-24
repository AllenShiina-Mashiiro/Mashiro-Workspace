# Mashiro Workspace — Product & Architecture Design

> A modular, local-first desktop workspace.

- **Repository:** AllenShiina-Mashiiro/Mashiro-Workspace
- **Initial platform:** Windows desktop
- **Application framework:** Tauri 2
- **Frontend:** React 19 + TypeScript + Vite
- **Native layer:** Rust
- **License:** GNU GPL v3.0

## 1. Product vision

Mashiro Workspace brings focused productivity and developer tools into one consistent desktop environment. It should feel like a coherent workspace rather than a collection of unrelated utilities.

The initial product is intentionally small. Markdown and Vault are the first functional modules; advanced system management, registry tooling, code graphs, and workflow visualization remain future possibilities.

## 2. Product principles

### Local-first

User documents and private data should be stored locally by default. Cloud synchronization is not a prerequisite for core functionality.

### Modular

Each feature owns a clear boundary: UI, domain logic, data access, and module-specific settings. Shared infrastructure belongs in shared packages rather than being duplicated.

### Security by design

Sensitive data must never be stored as plaintext. Key derivation, encryption, unlock flows, memory handling, backup, and recovery need explicit threat-model decisions and tests before Vault is production-ready.

### Consistent desktop experience

Navigation, typography, spacing, keyboard behavior, and interaction patterns should be consistent across modules.

### Incremental complexity

Prefer a working, understandable foundation over introducing dependencies and abstractions before they are needed.

## 3. Initial information architecture

- **Overview:** recent activity, module shortcuts, workspace status.
- **Projects:** organize related work and future project-specific resources.
- **Markdown:** local document browsing, editing, preview, and search.
- **Vault:** encrypted credentials and sensitive records.
- **Settings:** appearance, storage, and application preferences.

The sidebar and page shells provide the application structure. Markdown now has an initial local document workflow; Vault and Projects remain planned modules.

## 4. Technology direction

| Layer | Current / planned technology |
|---|---|
| Desktop shell | Tauri 2 |
| Native operations | Rust |
| UI | React 19 + TypeScript |
| Build tooling | Vite |
| Local relational data | SQLite (planned) |
| Markdown editor | CodeMirror 6 (planned) |
| UI state | React state initially; Zustand only if shared state complexity warrants it |
| Visual graph | React Flow (future, optional) |
| Key derivation | Argon2id (planned for Vault) |
| Authenticated encryption | XChaCha20-Poly1305 (planned for Vault) |

Dependencies should be added when the corresponding module is implemented, not preemptively.

## 5. Architecture boundaries

### Frontend

Responsible for presentation, navigation, input validation for usability, and rendering application state.

### Tauri / Rust

Responsible for privileged desktop operations, filesystem access, secure native integration, and commands exposed to the frontend.

### Persistence

Database access should be isolated behind repositories or service interfaces. UI components should not issue raw SQL or directly own storage details.

### Modules

Each module should have explicit interfaces and avoid reaching into another module's internal implementation. Shared capabilities should be provided through narrowly scoped application services.

## 6. Development roadmap

### Phase 0 — Application shell

- [x] Tauri + React + TypeScript scaffold
- [x] Branded application shell
- [x] Sidebar navigation
- [x] Dashboard overview
- [x] Initial Markdown / Vault / Projects / Settings entry points
- [x] Startup splash screen
- [ ] Verify frontend and native desktop builds
- [ ] Add automated checks and basic test structure

### Phase 1 — Markdown

- [ ] Decide document storage model (managed workspace files vs user-selected folders)
- [ ] Document browser and folder navigation
- [x] Basic Markdown editor
- [x] Basic rendered preview (headings, paragraphs, lists, quotes, code blocks, inline emphasis)
- [x] Create, rename, and delete documents
- [x] Search document titles and content
- [x] Import and export Markdown files
- [x] Automatic persistence to WebView localStorage
- [ ] Decide and implement managed workspace files vs user-selected folders
- [ ] Recovery, backup, and migration behavior
- [ ] Rich editor features and keyboard shortcuts

### Phase 2 — Vault

- [ ] Threat model and security design
- [ ] Master unlock and key lifecycle
- [ ] Authenticated encryption and versioned data format
- [ ] Secure CRUD flows
- [ ] Lock timeout and clipboard handling
- [ ] Backup and recovery design
- [ ] Security-focused tests

### Phase 3 — Workspace management

- [ ] Project creation and switching
- [ ] Recent activity
- [ ] Global search and keyboard shortcuts
- [ ] Workspace-level preferences

### Phase 4 — Optional visual tools

- [ ] Code relationship graph
- [ ] Command visualization
- [ ] Workflow graph editor
- [ ] Other developer utilities

These are exploratory extensions, not requirements for the first release.

## 7. UI direction

The visual direction combines:

- Supabase-inspired information density and navigation clarity.
- JetBrains-inspired desktop application structure and startup experience.
- Obsidian-inspired local document workflow.

The interface should remain restrained and practical. Avoid excessive gradients, oversized headings, decorative motion, and unnecessary visual noise. Dark mode is the initial direction; system theme support can be added later.

## 8. Startup experience

The application should show a compact branded splash screen while startup work is performed. The current implementation is a visual shell only; it must later be connected to actual initialization tasks such as loading settings and opening the local database. The app must not report readiness before those tasks succeed.

## 9. Data integrity and reliability

Before persistent modules ship, define:

- Atomic writes and transaction boundaries.
- Schema migrations.
- Error reporting and recovery behavior.
- Backup and restore.
- Safe shutdown and interrupted-write handling.
- Compatibility strategy for future data formats.

## 10. Engineering workflow

1. Inspect the existing implementation before changing it.
2. Keep changes focused and reviewable.
3. Run TypeScript checks and production builds after meaningful changes.
4. Add tests for domain logic and security-sensitive behavior.
5. Document architectural decisions that constrain future work.
6. Do not claim a feature is complete until its behavior is implemented and verified.

## 11. Current implementation status

The repository contains the Tauri/React application shell and an initial Markdown module. Markdown documents currently persist in the WebView's localStorage and can be imported from or exported to .md files. This is an MVP persistence layer, not yet a managed filesystem workspace or SQLite-backed store. Vault, Projects persistence, SQLite integration, and encryption are not implemented.

The immediate next milestone is to run the frontend and native desktop builds, validate the Markdown workflow, and then replace the prototype storage adapter with a deliberate Tauri filesystem or SQLite persistence layer. Vault should follow only after its threat model and key lifecycle are designed.
