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

The module pages are currently structural placeholders. Markdown persistence, the encrypted Vault, and project data management have not been implemented yet.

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
