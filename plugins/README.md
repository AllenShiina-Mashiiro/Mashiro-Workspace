# Plugins Directory

This directory is reserved for future Mashiro Workspace extensions.

## Current status

The application does **not** load, execute, install, update, or isolate plugins yet. Files placed here are not active extensions. This directory is an architectural placeholder only.

## Planned layout

A future plugin package may use this shape:

```text
plugins/
  <plugin-id>/
    plugin.json
    README.md
    dist/
```

The exact package format and runtime contract are not finalized.

## Planned manifest fields

The future `plugin.json` may define:

- `id`: stable, unique plugin identifier
- `name`: display name
- `version`: semantic version
- `apiVersion`: compatible Mashiro plugin API version
- `description`: short summary
- `entry`: plugin entry point

These fields are design notes, not a validated schema.

## Security requirements before activation

Before plugins can run, the project must define:

- Explicit user consent and enable/disable controls
- A permission/capability model with least-privilege defaults
- A trusted execution boundary and isolation strategy
- API and host-version compatibility checks
- Install, update, uninstall, and rollback behavior
- Signature/integrity policy and clear trust indicators
- Logging, failure handling, and resource limits

Do not put secrets, credentials, or private user data in plugin packages.
