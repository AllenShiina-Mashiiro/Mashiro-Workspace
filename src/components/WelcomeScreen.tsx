import { useMemo, useState } from "react";
import BrandMark from "./BrandMark";
import Icon from "./Icon";
import { formatRelativeTime } from "../lib/format";
import type { Workspace } from "../types";

interface WelcomeScreenProps {
  recent: Workspace[];
  onOpenWorkspace: (workspace: Workspace) => void;
  onRemoveRecent: (id: string) => void;
  onOpenFolder: () => void;
  onOpenMarkdown: () => void;
  onOpenSettings: () => void;
}

function getProjectInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed[0].toUpperCase() : "M";
}

export default function WelcomeScreen({
  recent,
  onOpenWorkspace,
  onRemoveRecent,
  onOpenFolder,
  onOpenMarkdown,
  onOpenSettings,
}: WelcomeScreenProps) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const searching = normalizedQuery.length > 0;
  const filtered = useMemo(
    () =>
      recent.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.folder.toLowerCase().includes(normalizedQuery),
      ),
    [recent, normalizedQuery],
  );

  let summary = `${recent.length} ${recent.length === 1 ? "project" : "projects"} on this device`;
  if (recent.length === 0) {
    summary = "Open a local folder to get started.";
  } else if (searching) {
    summary = `${filtered.length} matching ${filtered.length === 1 ? "project" : "projects"}`;
  }

  return (
    <div className="welcome-screen">
      <aside className="welcome-sidebar">
        <div className="welcome-brand">
          <BrandMark />
          <div className="welcome-brand-copy">
            <strong>Mashiro Workspace</strong>
            <span>Version 0.1.0</span>
          </div>
        </div>

        <nav className="welcome-nav" aria-label="Welcome">
          <span className="welcome-nav-item is-current" aria-current="page">
            <Icon name="projects" />
            Projects
          </span>
          <button type="button" className="welcome-nav-item" onClick={onOpenMarkdown}>
            <Icon name="markdown" />
            Markdown
          </button>
          <button type="button" className="welcome-nav-item" onClick={onOpenSettings}>
            <Icon name="settings" />
            Settings
          </button>
        </nav>

        <div className="welcome-sidebar-footer">
          <span className="status-pill">
            <i className="status-dot" />
            Local-first workspace
          </span>
        </div>
      </aside>

      <main className="welcome-main">
        <header className="welcome-toolbar">
          <label className="search-field welcome-search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <div className="welcome-actions">
            <button type="button" className="button button--secondary" onClick={onOpenMarkdown}>
              <Icon name="markdown" />
              New Markdown
            </button>
            <button type="button" className="button button--primary" onClick={onOpenFolder}>
              <Icon name="folderOpen" />
              Open Folder
            </button>
          </div>
        </header>

        <div className="welcome-content">
          <section className="welcome-section" aria-labelledby="welcome-projects-title">
            <header className="welcome-section-head">
              <div>
                <h1 id="welcome-projects-title">Projects</h1>
                <p>{summary}</p>
              </div>
              {recent.length > 0 && (
                <span className="welcome-count">
                  {recent.length.toString().padStart(2, "0")} recent
                </span>
              )}
            </header>

            {filtered.length > 0 && (
              <ul className="project-list">
                {filtered.map((item) => (
                  <li className="project-row" key={item.id}>
                    <button
                      type="button"
                      className="project-open"
                      onClick={() => onOpenWorkspace(item)}
                    >
                      <span className="project-icon">{getProjectInitial(item.name)}</span>
                      <span className="project-copy">
                        <strong>{item.name}</strong>
                        <span>Local folder · {item.folder}</span>
                      </span>
                      <span className="project-meta">{formatRelativeTime(item.openedAt)}</span>
                      <Icon name="arrowUpRight" />
                    </button>
                    <button
                      type="button"
                      className="project-remove"
                      onClick={() => onRemoveRecent(item.id)}
                      aria-label={`Remove ${item.name} from recent projects`}
                      title="Remove from recent projects"
                    >
                      <Icon name="close" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {recent.length > 0 && filtered.length === 0 && (
              <div className="projects-empty">
                <span className="projects-empty-icon">
                  <Icon name="search" />
                </span>
                <h2>No matching projects</h2>
                <p>Try a different project name or folder name.</p>
                <div className="projects-empty-actions">
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={() => setQuery("")}
                  >
                    Clear search
                  </button>
                </div>
              </div>
            )}

            {recent.length === 0 && (
              <div className="projects-empty">
                <span className="projects-empty-icon">
                  <Icon name="folderOpen" />
                </span>
                <h2>No recent projects</h2>
                <p>
                  Open a local folder to add it to this list. The folder picker currently records
                  the folder name only; native path and file-tree access are not connected yet.
                </p>
                <div className="projects-empty-actions">
                  <button type="button" className="button button--primary" onClick={onOpenFolder}>
                    <Icon name="folderOpen" />
                    Open Folder
                  </button>
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={onOpenMarkdown}
                  >
                    <Icon name="markdown" />
                    Open Markdown
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="welcome-footer">
          <span>Local-first by default</span>
          <span>Mashiro Workspace · Version 0.1.0</span>
        </footer>
      </main>
    </div>
  );
}
