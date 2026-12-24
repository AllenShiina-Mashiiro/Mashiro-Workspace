# Mashiro Workspace

A modular, local-first desktop workspace for documents, secure information, and developer tools.

## Current stack

- Tauri 2
- React 19
- TypeScript
- Vite
- Rust

## Current implementation

The first application shell includes:

- Dark desktop workspace layout
- Sidebar navigation and workspace identity
- Dashboard overview
- Module entry points for Markdown, Vault, Projects, and Settings
- Startup splash screen
- Responsive content layout for desktop windows
- Markdown document list and editor
- Basic Markdown preview
- Local browser-storage persistence
- Markdown import and export

The Markdown module now supports creating, editing, renaming, searching, deleting, previewing, importing, and exporting documents. Documents are automatically persisted in the Tauri WebView's localStorage for this MVP. This is not yet direct filesystem-backed storage. Vault encryption and project data management are not implemented yet.

## Development

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Start the Tauri desktop application:

```bash
npm run tauri dev
```

Build the frontend:

```bash
npm run build
```

## Product direction

See [PROJECT_DESIGN.md](./PROJECT_DESIGN.md) for product scope, architecture principles, and the development roadmap.

## License

This project is licensed under GNU GPL v3.0. See [LICENSE](./LICENSE).
