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

1. **Startup card:** a branded React startup card is shown while local preferences and fonts initialize. It holds briefly, fades out, and then enters Welcome. It is a single visual state, not a fabricated multi-step progress sequence.
2. **Welcome screen:** an IDE-style project launcher with category navigation, project search, Open Folder / New Markdown actions, recent-workspace rows with relative timestamps, and removable entries. In Tauri, Open Folder uses the native dialog and records the real project root path. The browser preview keeps a name-only fallback.
3. **Workbench:** title bar, activity rail, collapsible workspace sidebar, editor tabs, page content, terminal panel, and a bottom status bar. The sidebar contains the real project file tree when a project root is open and collapses automatically in narrow windows.
4. **Settings window:** an IDE-style modal with category search, General / Appearance / Markdown editor / Terminal / Storage / About, and OK / Cancel / Apply semantics. It covers interface language, density, and editor typography.
5. **Markdown:** create, edit, rename, delete, search, preview, import, export, and localStorage persistence. Editor typography is configurable in Settings.
6. **Code viewer:** project files open in read-only tabs with syntax highlighting, line numbers, language detection, copying, and binary/size guards.
7. **Terminal:** a bottom panel runs Windows PowerShell commands in the project root, captures stdout/stderr and exit codes, keeps command history, and remembers the working directory. Commands are non-interactive and state other than the working directory is not preserved between calls.
8. **Language:** interface text switches between Simplified Chinese and English, follows the browser/system language on first launch, and persists the selected language.

## Important current limitation

The Tauri app now selects a real local project folder through the official dialog plugin and reads the directory tree through project-scoped Rust commands. Access is read-only: the app can enumerate folders and open text files for viewing, but it does **not** yet edit or save project files, and an `.md` file opened from the tree is not connected to the Markdown document store. Folder contents are not copied into WebView storage. The browser preview still lacks a reliable native path and falls back to remembering the selected folder name.

Markdown documents remain in the WebView's localStorage under `mashiro.workspace.markdown.v1`. Recent workspace metadata uses `mashiro.workspace.recent.v1` and may include the selected root path; interface language, density, and editor typography use `mashiro.workspace.settings.v1`. These are prototype persistence layers, not SQLite or native document storage.

## Visual system

- The startup card is an intentional branded state shown while local settings and fonts initialize. It has a short minimum display time so it does not flash, followed by a fade transition.
- Interface chrome uses the system UI font (`Segoe UI Variable Text` / `Segoe UI` on Windows) to match the reference JetBrains IDE screenshots. This deliberately revises the original "JetBrains Mono for the whole interface" direction. JetBrains Mono, with Cascadia Code / Cascadia Mono / Consolas fallbacks, remains the editor, preview, and code font.
- Interface sizing is `rem`-based. The root font size follows the window through `clamp()`, and controls, spacing, panels, icons, and status bars scale together. Comfortable and Compact densities adjust the baseline.
- Markdown/code font size (12–24 px) and line height (1.4–2.2) are independent user settings and are not affected by window size.
- The settings window uses a desktop two-pane layout with searchable categories, grouped form rows, and a footer action bar.
- Layout is responsive: the workspace sidebar collapses below 1280 px and can be reopened, while overview content falls back to a single column when its content area becomes narrow.
- File reading is project-root-scoped and rejects path traversal, absolute paths, and symlink escapes. Text is limited to 2 MB and binary files are not decoded.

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
| Project selection | `tauri-plugin-dialog` (open-only capability) |
| Project file access | Rust commands scoped to the selected project root |
| Terminal | `powershell.exe` launched by Rust; one non-interactive command per entry |
| Code highlighting | `highlight.js`, dynamically imported when a code tab is viewed |
| Interface typography | System UI font; responsive `rem` scale |
| Editor typography | JetBrains Mono stack; configurable font size and line height |
| Interface language | English / Simplified Chinese local dictionary |
| Relational persistence | SQLite, planned |
| Markdown editor | Current textarea; CodeMirror 6 considered later |
| File-backed Markdown | Planned; current Markdown documents remain in localStorage |
| Vault key derivation | Argon2id, planned |
| Vault encryption | XChaCha20-Poly1305, planned |
| Graph visualization | React Flow, optional future module |

## Roadmap

### Phase 0 — Application shell
- [x] Tauri + React + TypeScript scaffold
- [x] Branded startup card and fade transition
- [x] IDE-inspired workbench shell
- [x] Welcome screen and recent workspace metadata
- [x] IDE-style project launcher with search and recent-project management
- [x] Collapsible workspace sidebar and bottom status bar
- [x] Persisted comfortable/compact density preference
- [x] Responsive interface typography scale
- [x] Independent Markdown editor font size and line height settings
- [x] English / Simplified Chinese interface switch
- [x] IDE-style settings window with search and OK / Cancel / Apply
- [x] Native folder picker, project file tree, and read-only code viewer
- [x] Bottom PowerShell terminal with working-directory persistence
- [x] Rust unit tests for path validation, text decoding, and PowerShell execution
- [ ] Draggable panel resizing and persisted panel layout
- [ ] Native window chrome and polished window controls
- [ ] Frontend automated tests and CI

### Phase 1 — Markdown
- [x] Basic Markdown editor and preview
- [x] Create, rename, delete, search
- [x] Import and export
- [x] WebView localStorage persistence
- [x] Native folder tree (read-only, via Explorer)
- [ ] Choose managed workspace files vs user-selected folders for Markdown authoring
- [ ] Native Markdown file open/save and file-backed editing
- [ ] Connect .md files from Explorer to the Markdown editor
- [ ] Recovery, backup, migration, and keyboard shortcuts
- [ ] Rich editor integration

### Phase 2 — Native project management
- [x] Tauri dialog integration and project-scoped filesystem commands
- [x] Durable recent project root paths (stored in localStorage for now)
- [x] Safe folder enumeration and text-file reading
- [x] Open and switch between multiple recent projects
- [ ] Project file editing/saving
- [ ] File watcher for external changes
- [ ] Create project folder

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
3. Run `npm run build` and `cargo test --manifest-path src-tauri/Cargo.toml --lib` after meaningful changes.
4. Test filesystem and PowerShell behavior against a real Windows desktop session.
5. Document limitations accurately; do not mark unimplemented native capabilities as complete.
