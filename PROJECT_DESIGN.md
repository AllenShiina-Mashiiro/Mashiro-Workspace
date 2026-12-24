# Mashiro Workspace — Product & Architecture Design

> A modular, local-first desktop workspace.

- **Repository:** AllenShiina-Mashiiro/Mashiro-Workspace
- **Initial platform:** Windows desktop
- **Application framework:** Tauri 2
- **Frontend:** React 19 + TypeScript + Vite
- **Native layer:** Rust
- **License:** GNU GPL v3.0

## Product direction

Mashiro Workspace is a local-first desktop environment for notes, projects, and developer tools. Its interaction model is inspired by desktop IDEs: startup, a project welcome screen, then a focused workbench. The visual language is independently designed and does not attempt to reproduce a specific IDE pixel-for-pixel.

## Current experience

1. **Startup:** a branded splash rendered from `index.html` is visible while the frontend bundle loads. Local preferences are read synchronously, so the app does not add an artificial waiting period.
2. **Welcome screen:** an IDE-style project launcher with category navigation, project search, Open Folder / New Markdown actions, recent-workspace rows with relative timestamps, and removable entries. It deliberately avoids marketing hero sections.
3. **Workbench:** title bar, activity rail, collapsible workspace sidebar, editor tabs, page content, and a bottom status bar. The sidebar collapses automatically in narrow windows and can be reopened from the title bar.
4. **Settings:** persisted comfortable/compact density plus Markdown editor font size and line height, both independent of the interface scale.
5. **Markdown:** create, edit, rename, delete, search, preview, import, export, and localStorage persistence. Editor typography is configurable in Settings.

## Important current limitation

The browser folder picker currently records the selected folder's display name and a recent-workspace entry. It does **not** obtain a durable native filesystem permission, resolve a reliable absolute path, create a project directory, or enumerate and edit files in that folder. Reopening a recent entry restores the UI context only. A later milestone must integrate Tauri's native dialog and filesystem APIs, permissions/capabilities, and a deliberate project model before claiming real project-folder support.

Markdown documents remain in the WebView's localStorage under `mashiro.workspace.markdown.v1`. Recent workspace metadata uses `mashiro.workspace.recent.v1`; interface density and editor typography use `mashiro.workspace.settings.v1`. These are prototype persistence layers, not SQLite or native file storage.

## Visual system

- The startup screen is an intentional branded loading state shown while the frontend loads, not a fixed delay.
- Interface chrome uses the system UI font (`Segoe UI Variable Text` / `Segoe UI` on Windows) to match the reference JetBrains IDE screenshots. This deliberately revises the original "JetBrains Mono for the whole interface" direction. JetBrains Mono, with Cascadia Code / Cascadia Mono / Consolas fallbacks, remains the editor, preview, and code font.
- Interface sizing is `rem`-based. The root font size follows the window through `clamp()`, and controls, spacing, panels, icons, and status bars scale together. Comfortable and Compact densities adjust the baseline.
- Markdown editor font size (12–24 px) and line height (1.4–2.2) are independent user settings and are not affected by window size.
- Layout is responsive: the workspace sidebar collapses below 1280 px and can be reopened, while overview and settings grids fall back to a single column when their content area becomes narrow.

## Architecture principles

- Local-first by default; cloud sync is optional.
- Keep presentation, domain logic, native operations, and persistence separate.
- Tauri/Rust owns privileged filesystem operations.
- Do not store Vault secrets in plaintext.
- Add dependencies only when the corresponding capability is designed and implemented.
- Never display a ready state before initialization succeeds.

## Plugin extensibility (reserved)

A top-level `plugins/` directory is reserved for future extensions. It currently contains documentation only; the application has no plugin discovery, loading, execution, installation, or update mechanism. Do not describe plugins as supported until a versioned plugin API, manifest schema, permission model, execution boundary, lifecycle, and compatibility policy are implemented and tested. See [`plugins/README.md`](plugins/README.md) for the preliminary package layout and security requirements.

## Technology direction

| Layer | Current / planned |
|---|---|
| Desktop shell | Tauri 2 |
| UI | React 19 + TypeScript |
| Build | Vite |
| Native operations | Rust |
| Interface typography | System UI font; responsive `rem` scale |
| Editor typography | JetBrains Mono stack; configurable font size and line height |
| Relational persistence | SQLite, planned |
| Markdown editor | Current textarea; CodeMirror 6 considered later |
| Vault key derivation | Argon2id, planned |
| Vault encryption | XChaCha20-Poly1305, planned |
| Graph visualization | React Flow, optional future module |

## Roadmap

### Phase 0 — Application shell
- [x] Tauri + React + TypeScript scaffold
- [x] Branded startup screen
- [x] IDE-inspired workbench shell
- [x] Welcome screen and recent workspace metadata
- [x] IDE-style project launcher with search and recent-project management
- [x] Collapsible workspace sidebar and bottom status bar
- [x] Persisted comfortable/compact density preference
- [x] Responsive interface typography scale
- [x] Independent Markdown editor font size and line height settings
- [ ] Draggable panel resizing and persisted panel layout
- [ ] Native window chrome and polished window controls
- [ ] Automated checks and basic test structure

### Phase 1 — Markdown
- [x] Basic Markdown editor and preview
- [x] Create, rename, delete, search
- [x] Import and export
- [x] WebView localStorage persistence
- [ ] Choose managed workspace files vs user-selected folders
- [ ] Native file open/save and folder tree
- [ ] Recovery, backup, migration, and keyboard shortcuts
- [ ] Rich editor integration

### Phase 2 — Native project management
- [ ] Tauri dialog and filesystem integration
- [ ] Durable project location model
- [ ] Create project folder
- [ ] Enumerate folders and files safely
- [ ] Open and manage multiple projects

### Phase 3 — Vault
- [ ] Threat model and security design
- [ ] Master unlock and key lifecycle
- [ ] Authenticated encryption and versioned data format
- [ ] Secure CRUD, lock timeout, clipboard handling
- [ ] Backup/recovery and security-focused tests

### Phase 4 — Optional visual tools
- [ ] Code relationship graph
- [ ] Command visualization
- [ ] Workflow graph editor

### Phase 5 — Plugin platform (reserved; not implemented)
- [ ] Define plugin use cases and extension points
- [ ] Versioned plugin manifest and host API
- [ ] Permission and capability model
- [ ] Sandboxed execution boundary and trust policy
- [ ] Plugin discovery, enable/disable, lifecycle, and error isolation
- [ ] Install/update/uninstall and compatibility checks
- [ ] Developer documentation and sample plugin

## Engineering workflow

1. Inspect the current implementation before changing it.
2. Keep changes focused and reviewable.
3. Run TypeScript checks and production builds after meaningful changes.
4. Test domain logic and security-sensitive behavior.
5. Document limitations accurately; do not mark unimplemented native capabilities as complete.
